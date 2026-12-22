// BTCPay Server (Greenfield API), ported from base44/shared/btcpay.ts with the same flow: create an invoice, poll its
// status, and a signed webhook; both finish the purchase the same idempotent way. The server's address (BTCPAY_HOST)
// and store (BTCPAY_STORE_ID) are vars; BTCPAY_API_KEY and BTCPAY_WEBHOOK_SECRET are secrets.
// Docs: https://docs.btcpayserver.org/API/Greenfield/v1/
import { find, insert, nowIso, update, updateStatement } from "./db.js";

export const btcpayConfig = (env) => ({
  host: String(env.BTCPAY_HOST || "").replace(/\/$/, ""),
  apiKey: env.BTCPAY_API_KEY,
  storeId: env.BTCPAY_STORE_ID,
  webhookSecret: env.BTCPAY_WEBHOOK_SECRET,
});

const greenfield = async (env, path, init = {}) => {
  const { host, apiKey } = btcpayConfig(env);
  if (!host || !apiKey) throw new Error("BTCPay isn't set up yet (BTCPAY_HOST, BTCPAY_API_KEY)");
  const res = await fetch(`${host}${path}`, { ...init, headers: { Authorization: `token ${apiKey}`, "Content-Type": "application/json", ...(init.headers || {}) } });
  if (!res.ok) {
    // The status only: BTCPay's own words can carry store details.
    console.error(JSON.stringify({ app: "bg", error: "btcpay", status: res.status }));
    throw new Error(`BTCPay answered ${res.status}`);
  }
  return res.json();
};

export const getGreenfieldInvoice = (env, id) => greenfield(env, `/api/v1/stores/${btcpayConfig(env).storeId}/invoices/${encodeURIComponent(id)}`);

export const createGreenfieldInvoice = (env, { amount, currency, metadata, redirectUrl, paymentMethods }) => {
  const { storeId } = btcpayConfig(env);
  if (!storeId) throw new Error("BTCPay isn't set up yet (BTCPAY_STORE_ID)");
  const checkout = {};
  if (redirectUrl) { checkout.redirectURL = redirectUrl; checkout.redirectAutomatically = true; }
  if (paymentMethods) checkout.paymentMethods = paymentMethods;
  return greenfield(env, `/api/v1/stores/${storeId}/invoices`, { method: "POST", body: JSON.stringify({ amount: String(amount), currency: currency || "USD", metadata: metadata || {}, checkout }) });
};

/** The Lightning BOLT11 and the on-chain address from an invoice's paymentMethods. */
export const extractPaymentMethods = (paymentMethods) => {
  let lightningInvoice = "", bitcoinAddress = "", paymentMethod = "";
  for (const pm of paymentMethods || []) {
    const id = pm.paymentMethodId || "";
    if (id.includes("LN") || id.includes("Lightning")) { lightningInvoice = pm.paymentLink || ""; if (!paymentMethod) paymentMethod = "lightning"; }
    else if (id === "BTC" || id.includes("OnChain") || id.includes("Chain")) { bitcoinAddress = pm.destination || ""; if (!paymentMethod) paymentMethod = "onchain"; }
  }
  return { lightningInvoice, bitcoinAddress, paymentMethod };
};

/** How a payment was made, as the webhook and the status check both read it (the last method listed wins, as before). */
export const settledMethod = (paymentMethods, fallback = { paymentMethod: "lightning", transactionId: "" }) => {
  let { paymentMethod, transactionId } = fallback;
  for (const pm of paymentMethods || []) {
    const id = pm.paymentMethodId || "";
    if (id.includes("LN") || id.includes("Lightning")) { paymentMethod = "lightning"; transactionId = pm.paymentLink || ""; }
    else if (id === "BTC" || id.includes("OnChain") || id.includes("Chain")) { paymentMethod = "onchain"; transactionId = pm.destination || ""; }
  }
  return { paymentMethod, transactionId };
};

/** BTCPay's status as ours. Settled = enough to unlock. */
export const mapStatus = (status) => {
  if (["Settled", "Paid", "Complete", "Confirmed", "Processing"].includes(status)) return { internal: "paid", settled: true };
  if (status === "Expired") return { internal: "expired", settled: false };
  if (status === "Invalid") return { internal: "failed", settled: false };
  return { internal: "new", settled: false };
};

const hexToBytes = (hex) => { const clean = String(hex).replace(/[^0-9a-fA-F]/g, ""); const a = new Uint8Array(Math.floor(clean.length / 2)); for (let i = 0; i < a.length; i++) a[i] = parseInt(clean.substr(i * 2, 2), 16); return a; };

/** The BTCPay-Sig header ("sha256=<hex>"): an HMAC-SHA256 of the raw body with the webhook secret, checked in constant time. */
export const verifyWebhookSignature = async (secret, rawBody, signature) => {
  if (!secret || !signature) return false;
  const sig = signature.startsWith("sha256=") ? signature.slice(7) : signature;
  if (!/^[0-9a-fA-F]{64}$/.test(sig)) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
  return crypto.subtle.verify("HMAC", key, hexToBytes(sig), new TextEncoder().encode(rawBody));
};

/** Idempotent: the invoice paid, access given, a receipt made. Safe from both the poll and the webhook. */
export const finalizeInvoice = async (db, record, settled) => {
  await update(db, "Invoice", record.id, {
    status: "paid", payment_method: settled.paymentMethod, transaction_id: settled.transactionId || record.transaction_id || "",
    btc_amount: settled.btcAmount ?? record.btc_amount ?? 0, settled_date: nowIso(),
  }, "status != 'paid'");
  const now = nowIso();
  await db.batch([
    db.prepare("INSERT INTO access (id, user_id, product_id, created_date, updated_date) VALUES (?1, ?2, ?3, ?4, ?4) ON CONFLICT (user_id, product_id) DO NOTHING").bind(crypto.randomUUID().replace(/-/g, "").slice(0, 24), record.user_id, record.product_id, now),
    db.prepare(`INSERT INTO receipts (id, invoice_id, btcpay_invoice_id, receipt_number, product_id, product_name, user_id, user_email, btc_amount, fiat_amount, currency, payment_method, transaction_id, store_name, created_date, updated_date)
      VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, 'BTCPay Store', ?14, ?14) ON CONFLICT (invoice_id) DO NOTHING`).bind(
      crypto.randomUUID().replace(/-/g, "").slice(0, 24), record.id, record.btcpay_invoice_id, `R${Date.now().toString(36).toUpperCase()}${Math.floor(Math.random() * 36).toString(36)}`,
      record.product_id, record.product_name, record.user_id, record.user_email, settled.btcAmount ?? record.btc_amount ?? 0, record.amount, record.currency, settled.paymentMethod, settled.transactionId || record.transaction_id || "", now),
  ]);
};

const makeReceiptId = () => `DR-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 46656).toString(36).toUpperCase()}`;

/**
 * Idempotent finish for a debate payment. "membership": paid, with a receipt id. post/engage/fork/comment: the action
 * runs exactly once (the payment row is claimed first, so two finishers at once can't both run it), then it is paid.
 */
export const finalizeDebatePayment = async (db, record, settled) => {
  if (record.status === "paid") return { alreadyPaid: true, receiptId: record.receipt_id || "", userId: record.user_id };
  const now = nowIso(), name = record.user_name || record.user_email || "Anonymous", receiptId = record.receipt_id || makeReceiptId();
  const paid = { status: "paid", receipt_id: receiptId, payment_method: settled.paymentMethod, transaction_id: settled.transactionId || "", settled_date: now };
  if (record.action_type === "membership") {
    const done = await update(db, "DebatePayment", record.id, paid, "status != 'paid'");
    return done ? { alreadyPaid: false, receiptId, userId: record.user_id } : { alreadyPaid: true, receiptId: record.receipt_id || "", userId: record.user_id };
  }
  // Claim it: only one finisher moves it out of 'new'/'expired'.
  const claim = await db.prepare("UPDATE debate_payments SET status = 'paid', receipt_id = ?2, updated_date = ?3 WHERE id = ?1 AND status != 'paid' RETURNING id").bind(record.id, receiptId, now).first();
  if (!claim) return { alreadyPaid: true, receiptId: record.receipt_id || "", userId: record.user_id };
  try { return await runDebateAction(db, record, { now, name, receiptId, paid }); } catch (e) {
    // Put it back, so the next poll tries again rather than leaving a paid action undone.
    await db.prepare("UPDATE debate_payments SET status = ?2 WHERE id = ?1").bind(record.id, record.status || "new").run();
    throw e;
  }
};

const runDebateAction = async (db, record, { now, name, receiptId, paid }) => {
  let resultDebateId = record.result_debate_id || "", resultArgumentId = record.result_argument_id || "";
  const arg = (id, side, text) => ({ id, author_id: record.user_id, author_name: name, side, text, note: null, created_date: now });
  if ((record.action_type === "post" || record.action_type === "fork") && !resultDebateId) {
    const created = await insert(db, "Debate", {
      topic: record.topic || "", proposer_id: record.user_id, proposer_name: name, challenger_id: null, challenger_name: null, status: "open", time_limit: 10,
      parent_debate_id: record.action_type === "fork" ? record.debate_id : "", votes: [], arguments: [arg(`a-${Date.now()}`, "pro", record.topic || "")], created_by: record.user_id,
    });
    resultDebateId = created.id;
  } else if ((record.action_type === "engage" || record.action_type === "comment") && !resultArgumentId) {
    const fresh = (await find(db, "Debate", { id: record.debate_id }, { limit: 1 }))[0];
    if (fresh) {
      const engage = record.action_type === "engage", argId = `${engage ? "r" : "c"}-${Date.now()}`;
      await update(db, "Debate", record.debate_id, {
        ...(engage ? { status: "engaged", challenger_id: record.user_id, challenger_name: name } : {}),
        arguments: [...(fresh.arguments || []), arg(argId, engage ? "con" : "comment", record.comment_text || "")],
      });
      resultArgumentId = argId;
    }
  }
  await updateStatement(db, "DebatePayment", record.id, { ...paid, result_debate_id: resultDebateId, result_argument_id: resultArgumentId }).run();
  return { alreadyPaid: false, receiptId, resultDebateId, resultArgumentId, userId: record.user_id };
};
