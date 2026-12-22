// The old Base44 functions (POST /api/functions/<name>), entities (/api/entities/<Name>) and integrations
// (/api/integrations/*), each with who may use it. Ported from base44/functions/*/entry.ts; what they answer is unchanged.
import { json, refusal, Problem } from "./http.js";
import { bump, placeOf } from "./guard.js";
import { ENTITIES, find, get, insert, newId, remove, update } from "./db.js";
import { createGreenfieldInvoice, extractPaymentMethods, finalizeDebatePayment, finalizeInvoice, getGreenfieldInvoice, mapStatus, settledMethod, verifyWebhookSignature, btcpayConfig } from "./btcpay.js";
import { createCheckoutSession, extractSessionPayment, getCheckoutSession, mapSessionStatus } from "./speed.js";
import { fetchBip110Signaling, refreshBip110Status } from "./bip110.js";
import { fetchLinkPreview } from "./linkpreview.js";
import { ISSUES, REPO } from "./github-issues.js";
import { send } from "./mail.js";

const SATS = 2100, COMMENT_SATS = 21;
const signedIn = (me) => { if (!me) throw new Problem(401, "Unauthorized", "auth_required"); return me; };
const admin = (me) => { if (signedIn(me).role !== "admin") throw new Problem(403, "Forbidden", "forbidden"); return me; };
const displayName = (me, fallback = "Member") => String(me.debate_name || me.full_name || fallback).trim();
export const isMember = async (db, userId) => !!(await db.prepare("SELECT 1 FROM debate_payments WHERE user_id = ?1 AND action_type = 'membership' AND status = 'paid' LIMIT 1").bind(userId).first());
/** Only links back to this site go into redirects and mails. */
const ownUrl = (env, url) => { try { const u = new URL(String(url || ""), env.SITE_ORIGIN); return u.origin === env.SITE_ORIGIN ? u.href : undefined; } catch { return undefined; } };

// ── BTCPay: products and donations ──

const createBtcpayInvoice = async ({ env, db, body, me }) => {
  signedIn(me);
  if (!body.productId) return refusal("bad_request", 400, "productId required");
  const product = await get(db, "Product", body.productId);
  if (!product) return refusal("not_found", 404, "Product not found");
  const orderId = `ORD-${Date.now().toString(36).toUpperCase()}`;
  const inv = await createGreenfieldInvoice(env, {
    amount: product.price, currency: product.currency || "USD",
    metadata: { orderId, productId: product.id, productName: product.title, userId: me.id, userEmail: me.email },
    redirectUrl: ownUrl(env, body.redirectUrl),
  });
  const { lightningInvoice, bitcoinAddress } = extractPaymentMethods(inv.paymentMethods);
  const record = await insert(db, "Invoice", {
    order_id: orderId, btcpay_invoice_id: inv.id, product_id: product.id, product_name: product.title, user_id: me.id, user_email: me.email,
    amount: product.price, currency: product.currency || "USD", status: "new", checkout_url: inv.checkoutLink || "", lightning_invoice: lightningInvoice, bitcoin_address: bitcoinAddress,
  });
  return json({ invoiceId: inv.id, invoiceRecordId: record.id, orderId, checkoutUrl: inv.checkoutLink, lightningInvoice, bitcoinAddress, amount: product.price, currency: product.currency || "USD" });
};

const checkBtcpayInvoiceStatus = async ({ env, db, body, me }) => {
  signedIn(me);
  if (!body.invoiceRecordId) return refusal("bad_request", 400, "invoiceRecordId required");
  const record = await get(db, "Invoice", body.invoiceRecordId);
  if (!record) return refusal("not_found", 404, "Invoice not found");
  if (record.user_id !== me.id) return refusal("forbidden", 403, "Forbidden");
  const inv = await getGreenfieldInvoice(env, record.btcpay_invoice_id);
  const m = mapStatus(inv.status);
  if (m.settled && record.status !== "paid") {
    const s = settledMethod(inv.paymentMethods, { paymentMethod: record.payment_method || "lightning", transactionId: record.transaction_id || "" });
    await finalizeInvoice(db, record, { ...s, btcAmount: record.btc_amount });
  }
  return json({ status: m.internal, settled: m.settled, rawStatus: inv.status, invoiceRecordId: record.id });
};

/** POST /api/btcpay/webhook (and /api/functions/btcpayWebhook, the old address): signed by BTCPay, never trusted unsigned. */
export const btcpayWebhook = async ({ env, db, rawBody, request }) => {
  const valid = await verifyWebhookSignature(btcpayConfig(env).webhookSecret, rawBody, request.headers.get("BTCPay-Sig") || "");
  if (!valid) return refusal("bad_signature", 401, "Invalid signature");
  let event;
  try { event = JSON.parse(rawBody); } catch { return refusal("bad_request", 400, "Not JSON"); }
  if (event.type !== "InvoiceSettled" && event.type !== "InvoicePaymentSettled") return json({ ignored: true, reason: `event not handled: ${event.type}` });
  const inv = event.data || event.invoice || {}, btcpayId = inv.id || event.invoiceId;
  if (!btcpayId) return refusal("bad_request", 400, "No invoice id in payload");
  const s = settledMethod(inv.paymentMethods);
  const record = (await find(db, "Invoice", { btcpay_invoice_id: btcpayId }, { limit: 1 }))[0];
  if (record) {
    if (record.status === "paid") return json({ ok: true, duplicate: true });
    await finalizeInvoice(db, record, { ...s, btcAmount: record.btc_amount });
    return json({ ok: true, settled: true });
  }
  const dp = (await find(db, "DebatePayment", { btcpay_invoice_id: btcpayId }, { limit: 1 }))[0];
  if (!dp) return refusal("not_found", 404, "Invoice not found");
  if (dp.status === "paid") return json({ ok: true, duplicate: true });
  await finalizeDebatePayment(db, dp, s);
  return json({ ok: true, settled: true });
};

const btcUsdRate = async () => {
  const headers = { Accept: "application/json", "User-Agent": "bitcoinguide/1.0" };
  try { const r = await fetch("https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd", { headers }); if (r.ok) { const n = Number((await r.json())?.bitcoin?.usd); if (Number.isFinite(n) && n > 0) return n; } } catch { /* next */ }
  try { const r = await fetch("https://api.coinbase.com/v2/prices/BTC-USD/spot", { headers }); if (r.ok) { const n = Number((await r.json())?.data?.amount); if (Number.isFinite(n) && n > 0) return n; } } catch { /* next */ }
  throw new Problem(503, "Unable to fetch BTC/USD rate right now");
};
const btc = (n) => n.toFixed(8).replace(/\.?0+$/, "");

/** Public: no account needed. Counted per place, since anyone can ask. */
const createDonationInvoice = async ({ env, db, body, ip, now }) => {
  if (!(await bump(db, "donate", await placeOf(ip), 20, 3600000, now))) return refusal("rate_limited", 429, "Too many invoices from here. Try again later.", { retryAfter: 3600 });
  const currency = String(body?.currency || "sats").toLowerCase(), raw = Number(body?.amount);
  if (!Number.isFinite(raw) || raw <= 0 || raw > 1e9) return refusal("bad_request", 400, "amount required (must be > 0)");
  const amount = currency === "usd" ? btc(raw / (await btcUsdRate())) : currency === "btc" ? btc(raw) : btc(raw / 1e8);
  if (!(Number(amount) > 0)) return refusal("bad_request", 400, "amount too small");
  const inv = await createGreenfieldInvoice(env, { amount, currency: "BTC", metadata: { type: "donation", amount: raw, currency }, paymentMethods: ["BTC-LightningNetwork", "BTC-OnChain"] });
  const { lightningInvoice, bitcoinAddress } = extractPaymentMethods(inv.paymentMethods);
  return json({ invoiceId: inv.id, checkoutUrl: inv.checkoutLink, lightningInvoice, bitcoinAddress, amount: raw, currency });
};

// ── Debates (Speed checkout) ──

const createDebateInvoice = async ({ env, db, body, me }) => {
  signedIn(me);
  const { action, debateId, topic, commentText, redirectUrl } = body;
  if (!["membership", "post", "engage", "fork", "comment"].includes(action)) return refusal("bad_request", 400, "invalid action");
  if ((action === "post" || action === "fork") && !String(topic || "").trim()) return refusal("bad_request", 400, "topic required");
  if (["engage", "fork", "comment"].includes(action) && !debateId) return refusal("bad_request", 400, "debateId required");
  if (action === "comment" && !String(commentText || "").trim()) return refusal("bad_request", 400, "commentText required");
  if (String(topic || "").length > 1000 || String(commentText || "").length > 5000) return refusal("bad_request", 400, "Too long");
  if (debateId && !(await get(db, "Debate", debateId))) return refusal("not_found", 404, "Debate not found");
  const orderId = `DBT-${Date.now().toString(36).toUpperCase()}`, amount = action === "comment" ? COMMENT_SATS : SATS;
  const record = await insert(db, "DebatePayment", {
    order_id: orderId, action_type: action, user_id: me.id, user_email: me.email, user_name: displayName(me), debate_id: debateId || "",
    topic: String(topic || "").trim(), comment_text: String(commentText || "").trim(), amount_sats: amount, status: "new",
  });
  const session = await createCheckoutSession(env, {
    currency: "SATS", amount, description: `Bitclank Bill debate — ${action}`, successUrl: ownUrl(env, redirectUrl),
    metadata: { orderId, action, debateId: debateId || "", debatePaymentId: record.id, userId: me.id, userEmail: me.email },
  });
  const checkoutUrl = session.url || session.default_url || "";
  await update(db, "DebatePayment", record.id, { btcpay_invoice_id: session.id, checkout_url: checkoutUrl });
  return json({ invoiceId: session.id, debateRecordId: record.id, orderId, checkoutUrl, lightningInvoice: "", bitcoinAddress: "", amountSats: amount, userId: me.id });
};

const checkDebateInvoiceStatus = async ({ env, db, body }) => {
  if (!body.debateRecordId) return refusal("bad_request", 400, "debateRecordId required");
  const record = await get(db, "DebatePayment", body.debateRecordId);
  if (!record) return refusal("not_found", 404, "not found");
  const base = { debateRecordId: record.id, userId: record.user_id, userName: record.user_name, actionType: record.action_type };
  if (record.status === "paid") return json({ status: "paid", settled: true, receiptId: record.receipt_id || "", ...base });
  if (!record.btcpay_invoice_id) return json({ status: "new", settled: false, debateRecordId: record.id });
  const session = await getCheckoutSession(env, record.btcpay_invoice_id);
  const m = mapSessionStatus(session.status);
  const fin = m.settled ? await finalizeDebatePayment(db, record, extractSessionPayment(session)) : null;
  return json({ status: m.internal, settled: m.settled, receiptId: fin?.receiptId || record.receipt_id || "", ...base });
};

const checkDebateMembership = async ({ db, me }) => {
  if (!me) return json({ authenticated: false, paid: false });
  return json({ authenticated: true, paid: await isMember(db, me.id), userId: me.id, email: me.email, name: me.debate_name || me.full_name || "" });
};

const createDebate = async ({ db, body, me }) => {
  signedIn(me);
  if (!(await isMember(db, me.id))) return refusal("forbidden", 403, "Not a member");
  const topic = String(body?.topic || "").trim();
  if (!topic) return refusal("bad_request", 400, "topic required");
  if (topic.length > 1000) return refusal("bad_request", 400, "topic too long");
  if (body.parentDebateId && !(await get(db, "Debate", body.parentDebateId))) return refusal("bad_request", 400, "parent debate not found");
  const name = displayName(me), now = new Date().toISOString();
  const created = await insert(db, "Debate", {
    topic, proposer_id: me.id, proposer_name: name, challenger_id: null, challenger_name: null, status: "open", time_limit: 10, parent_debate_id: body.parentDebateId || "", votes: [], created_by: me.id,
    arguments: [{ id: `a-${Date.now()}`, author_id: me.id, author_name: name, side: body.side === "con" ? "con" : "pro", text: topic, note: null, created_date: now }],
  });
  return json({ id: created.id, topic: created.topic });
};

const notifyDebateResponse = async ({ env, db, body, me, now }) => {
  signedIn(me);
  if (!body?.debateId) return refusal("bad_request", 400, "debateId required");
  const debate = await get(db, "Debate", body.debateId);
  if (!debate) return refusal("not_found", 404, "Debate not found");
  if (!debate.proposer_id || debate.proposer_id === me.id) return json({ notified: false, reason: "own_debate" });
  // Only someone who has written in this debate can trigger the mail, and only a few a day.
  if (!(debate.arguments || []).some((a) => a.author_id === me.id)) return json({ notified: false, reason: "not_a_participant" });
  if (!(await bump(db, "notify", `${me.id}:${debate.id}`, 3, 86400000, now))) return json({ notified: false, reason: "rate_limited" });
  const proposer = await get(db, "User", debate.proposer_id);
  if (!proposer?.email) return json({ notified: false, reason: "no_proposer" });
  if (proposer.debate_notify === false) return json({ notified: false, reason: "disabled" });
  await send(env, {
    to: proposer.email, subject: "New response to your debate",
    text: `${displayName(me, "A member")} responded to your debate prompt:\n\n"${debate.topic || "your debate prompt"}"\n\nView and reply on the forum:\n${env.SITE_ORIGIN}/debate`,
  });
  return json({ notified: true });
};

// ── BIP-110, link previews, GitHub ──

const runBip110Refresh = async ({ env, me }) => { admin(me); return json(await refreshBip110Status(env)); };
const getBip110 = async ({ env }) => json(await fetchBip110Signaling(env));
const linkPreview = async ({ db, body, ip, now }) => {
  if (!(await bump(db, "preview", await placeOf(ip), 60, 3600000, now))) return refusal("rate_limited", 429, "Too many previews. Try again later.");
  return json(await fetchLinkPreview(body?.url));
};
const openIssue = (name) => async ({ env, me }) => {
  admin(me);
  if (!env.GITHUB_TOKEN) return refusal("not_set_up", 503, "Opening GitHub issues is turned off (no GITHUB_TOKEN).");
  const issue = ISSUES[name];
  const res = await fetch(`https://api.github.com/repos/${REPO}/issues`, {
    method: "POST",
    headers: { Authorization: `Bearer ${env.GITHUB_TOKEN}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", "Content-Type": "application/json", "User-Agent": "bitcoinguide" },
    body: JSON.stringify({ title: issue.title, body: issue.body }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) return json({ error: "GitHub API error", status: res.status }, 502);
  return json({ ok: true, issue_url: data.html_url, issue_number: data.number });
};

export const FUNCTIONS = {
  createBtcpayInvoice, checkBtcpayInvoiceStatus, createDonationInvoice,
  createDebateInvoice, checkDebateInvoiceStatus, checkDebateMembership, createDebate, notifyDebateResponse,
  refreshBip110Status: runBip110Refresh, fetchBip110Signaling: getBip110, fetchLinkPreview: linkPreview,
  openEntropyLabIssue: openIssue("openEntropyLabIssue"), openEntropyLabI18nIssue: openIssue("openEntropyLabI18nIssue"), openEntropyLabKeyStationIssue: openIssue("openEntropyLabKeyStationIssue"),
};

// ── Entities ──

const PUBLIC_READ = new Set(["Product", "Bip110Status", "Debate"]);
const OWN_READ = new Set(["Access", "Receipt", "Invoice", "DebatePayment"]);
const parseQuery = (url) => { try { const q = JSON.parse(url.searchParams.get("q") || "{}"); return q && typeof q === "object" && !Array.isArray(q) ? q : {}; } catch { return {}; } };
const ownView = (name, row, me) => (OWN_READ.has(name) && me.role !== "admin" && row.user_id !== me.id ? null : row);

/** GET /api/entities/<Name>[?q=&sort=&limit=], GET/PATCH/DELETE /api/entities/<Name>/<id>, POST /api/entities/<Name>. */
export const entityRoute = async (c, name, id) => {
  const { db, request, url, me } = c, method = request.method;
  if (!ENTITIES[name] || name === "User") return refusal("not_found", 404, "Not found");
  const canRead = PUBLIC_READ.has(name) || (OWN_READ.has(name) && me);
  if (method === "GET") {
    if (!canRead) return refusal("auth_required", 401, "Unauthorized");
    if (id) { const row = await get(db, name, id); const seen = row && (PUBLIC_READ.has(name) ? row : ownView(name, row, me)); return seen ? json(seen) : refusal("not_found", 404, "Not found"); }
    const q = parseQuery(url);
    if (OWN_READ.has(name) && me.role !== "admin") q.user_id = me.id;
    return json(await find(db, name, q, { sort: url.searchParams.get("sort") || "-created_date", limit: url.searchParams.get("limit") || 100 }));
  }
  signedIn(me);
  if (name === "Debate" && method === "PATCH" && id) return updateDebate(c, id);
  if (name === "Debate" && method === "DELETE" && id) {
    const d = await get(db, name, id);
    if (!d) return refusal("not_found", 404, "Not found");
    if (me.role !== "admin" && d.proposer_id !== me.id && d.created_by !== me.id) return refusal("forbidden", 403, "Only the proposer can delete this debate");
    await remove(db, name, id);
    return json({ ok: true });
  }
  admin(me);
  if (method === "POST" && !id) return json(await insert(db, name, c.body));
  if (method === "PATCH" && id) { const r = await update(db, name, id, c.body); return r ? json(r) : refusal("not_found", 404, "Not found"); }
  if (method === "DELETE" && id) { await remove(db, name, id); return json({ ok: true }); }
  return refusal("not_found", 404, "Not found");
};

const SIDES = ["pro", "con", "comment"];
/**
 * A member changing a debate, as DebateCard does: their own vote, adding their own arguments or taking back their own,
 * taking an empty side or leaving their own. Anything else is refused (an admin may do anything).
 */
export const updateDebate = async ({ db, body, me }, id) => {
  const old = await get(db, "Debate", id);
  if (!old) return refusal("not_found", 404, "Not found");
  const isAdmin = me.role === "admin";
  if (!isAdmin && !(await isMember(db, me.id))) return refusal("forbidden", 403, "Not a member");
  const set = {}, no = (m) => refusal("forbidden", 403, m);
  if (body.votes !== undefined) {
    if (!Array.isArray(body.votes) || body.votes.length > 10000) return no("Bad votes");
    const others = (v) => JSON.stringify(v.filter((x) => x?.user_id !== me.id).map((x) => [x.user_id, x.value]));
    const mine = body.votes.filter((v) => v?.user_id === me.id);
    if (!isAdmin && (others(body.votes) !== others(old.votes || []) || mine.length > 1 || mine.some((v) => v.value !== 1 && v.value !== -1))) return no("You can only change your own vote");
    set.votes = body.votes.map((v) => ({ user_id: String(v.user_id), value: v.value === -1 ? -1 : 1, created_date: String(v.created_date || new Date().toISOString()) }));
  }
  if (body.arguments !== undefined) {
    if (!Array.isArray(body.arguments) || body.arguments.length > 2000) return no("Bad arguments");
    const before = new Map((old.arguments || []).map((a) => [a.id, a]));
    const kept = body.arguments.filter((a) => before.has(a?.id)), added = body.arguments.filter((a) => !before.has(a?.id));
    const gone = [...before.values()].filter((a) => !kept.some((k) => k.id === a.id));
    if (!isAdmin) {
      if (kept.some((a) => JSON.stringify(a) !== JSON.stringify(before.get(a.id)))) return no("Arguments can't be edited");
      if (gone.some((a) => a.author_id !== me.id)) return no("You can only delete your own comments");
      if (added.some((a) => a.author_id !== me.id || !SIDES.includes(a.side) || typeof a.text !== "string" || !a.text.trim() || a.text.length > 5000 || typeof a.id !== "string" || a.id.length > 40)) return no("Bad argument");
      if (added.length > 3) return no("Too many at once");
    }
    set.arguments = body.arguments;
  }
  for (const slot of ["proposer", "challenger"]) {
    const k = `${slot}_id`;
    if (body[k] === undefined) continue;
    if (!isAdmin) {
      const take = body[k] === me.id && !old[k], leave = body[k] === null && old[k] === me.id, same = body[k] === old[k];
      if (!take && !leave && !same) return no("That side is taken");
    }
    set[k] = body[k] || null;
    set[`${slot}_name`] = body[k] ? String(body[`${slot}_name`] || displayName(me, "Anonymous")).slice(0, 60) : null;
  }
  if (body.status !== undefined) {
    if (!["open", "engaged", "closed"].includes(body.status) || (body.status === "closed" && !isAdmin)) return no("Bad status");
    set.status = body.status;
  }
  return json(await update(db, "Debate", id, set));
};

// ── Integrations ──

/** Core.SendEmail: a signed-in person may mail themselves (the receipt button), a few a day. */
export const sendEmailRoute = async ({ env, db, body, me, now }) => {
  signedIn(me);
  if (String(body.to || "").trim().toLowerCase() !== me.email) return refusal("forbidden", 403, "Mail can only go to your own address");
  if (!(await bump(db, "self-mail", me.id, 10, 86400000, now))) return refusal("rate_limited", 429, "Too many mails today");
  const subject = String(body.subject || "").slice(0, 200), text = String(body.body || "").slice(0, 5000);
  if (!subject || !text) return refusal("bad_request", 400, "subject and body required");
  return (await send(env, { to: me.email, subject, text })) ? json({ ok: true }) : refusal("mail_failed", 502, "Mail couldn't be sent");
};

const IMAGE_TYPES = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/gif": "gif" };
export const UPLOAD_MAX = 4 * 1024 * 1024;
/** Core.UploadFile: a picture (the debate avatar), up to 4 MB, into R2 (FILES) under uploads/. */
export const uploadRoute = async ({ env, db, request, me, now }) => {
  signedIn(me);
  if (!env.FILES) return refusal("not_set_up", 503, "Uploads aren't set up yet");
  if (!(await bump(db, "upload", me.id, 30, 86400000, now))) return refusal("rate_limited", 429, "Too many uploads today");
  if (Number(request.headers.get("content-length") || 0) > UPLOAD_MAX + 64 * 1024) return refusal("too_big", 413, "Image must be under 4MB.");
  let file;
  try { file = (await request.formData()).get("file"); } catch { return refusal("bad_request", 400, "No file"); }
  if (!file || typeof file === "string") return refusal("bad_request", 400, "No file");
  const ext = IMAGE_TYPES[file.type];
  if (!ext) return refusal("bad_type", 415, "Only PNG, JPEG, WebP or GIF pictures");
  if (file.size > UPLOAD_MAX) return refusal("too_big", 413, "Image must be under 4MB.");
  const key = `avatars/${me.id}/${newId()}.${ext}`;
  await env.FILES.put(`uploads/${key}`, await file.arrayBuffer(), { httpMetadata: { contentType: file.type } });
  return json({ file_url: `/files/${key}` });
};

/** GET /files/<key> (uploads) and /media/<key> (videos and reading PDFs), from R2, with Range for video. */
export const serveR2 = async (env, request, key) => {
  if (!env.FILES || !/^[A-Za-z0-9._/-]{1,300}$/.test(key) || key.includes("..")) return new Response("Not found", { status: 404 });
  const range = request.headers.get("range");
  const obj = await env.FILES.get(key, range ? { range: request.headers } : {});
  if (!obj) return new Response("Not found", { status: 404 });
  const h = new Headers();
  obj.writeHttpMetadata(h);
  h.set("etag", obj.httpEtag);
  h.set("accept-ranges", "bytes");
  h.set("cache-control", "public, max-age=86400");
  h.set("x-content-type-options", "nosniff");
  // Browsers refuse to show a sandboxed PDF. The reading PDFs are ours (visitors can only upload pictures), so they go without.
  const pdf = key.startsWith("media/") && key.endsWith(".pdf");
  h.set("content-security-policy", pdf ? "frame-ancestors 'self'" : "default-src 'none'; img-src 'self'; media-src 'self'; style-src 'unsafe-inline'; sandbox");
  if (range && obj.range) {
    const offset = obj.range.suffix !== undefined ? obj.size - obj.range.suffix : obj.range.offset || 0, length = obj.range.length ?? obj.size - offset;
    h.set("content-range", `bytes ${offset}-${offset + length - 1}/${obj.size}`);
    h.set("content-length", String(length));
    return new Response(request.method === "HEAD" ? null : obj.body, { status: 206, headers: h });
  }
  h.set("content-length", String(obj.size));
  return new Response(request.method === "HEAD" ? null : obj.body, { headers: h });
};

/**
 * The OBL film's files (/media/obl-ooga-life*) are static assets (scripts/obl-video.mjs). The Worker passes them
 * through and answers Range itself when the assets server sends the whole file, so seeking always works.
 */
export const serveAssetWithRange = async (env, request) => {
  const range = request.headers.get("range");
  const res = await env.ASSETS.fetch(new Request(request.url, { method: "GET" }));
  if (!res.ok) return res;
  const h = new Headers(res.headers);
  h.set("accept-ranges", "bytes");
  const m = range && res.status === 200 ? /^bytes=(\d*)-(\d*)$/.exec(range.trim()) : null;
  if (!m || (m[1] === "" && m[2] === "")) {
    return new Response(request.method === "HEAD" ? null : res.body, { status: res.status, headers: h });
  }
  const buf = await res.arrayBuffer(), size = buf.byteLength;
  let start, end;
  if (m[1] === "") { start = Math.max(0, size - Number(m[2])); end = size - 1; } else { start = Number(m[1]); end = m[2] === "" ? size - 1 : Math.min(Number(m[2]), size - 1); }
  if (start >= size || start > end) { h.set("content-range", `bytes */${size}`); return new Response(null, { status: 416, headers: h }); }
  h.set("content-range", `bytes ${start}-${end}/${size}`);
  h.set("content-length", String(end - start + 1));
  return new Response(request.method === "HEAD" ? null : buf.slice(start, end + 1), { status: 206, headers: h });
};
