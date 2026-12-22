import { test } from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { outside, reply, site } from "./site.mjs";
import { verifyWebhookSignature, mapStatus } from "../src/btcpay.js";

const sign = (body, secret = "whsec-test") => `sha256=${createHmac("sha256", secret).update(body).digest("hex")}`;

/** A pretend BTCPay store: invoices it made, and the status each one has. */
const fakeBtcpay = () => {
  const invoices = new Map(); let n = 0;
  return {
    invoices,
    answer: (url, init) => {
      if (!url.startsWith("https://pay.example.org/api/v1/stores/store1/invoices")) return undefined;
      assert.equal(init.headers.Authorization, "token test-key");
      if (init.method === "POST") {
        const body = JSON.parse(init.body), id = `inv${++n}`;
        invoices.set(id, { id, status: "New", body });
        return reply({ id, checkoutLink: `https://pay.example.org/i/${id}`, paymentMethods: [{ paymentMethodId: "BTC-LightningNetwork", paymentLink: "lnbc1test" }, { paymentMethodId: "BTC-OnChain", destination: "bc1qtest" }] });
      }
      const id = url.split("/").pop(), inv = invoices.get(id);
      return inv ? reply({ id, status: inv.status, paymentMethods: [{ paymentMethodId: "BTC-LightningNetwork", paymentLink: "lnbc1paid" }] }) : reply({}, 404);
    },
  };
};
/** A pretend Speed: checkout sessions and their status. */
const fakeSpeed = () => {
  const sessions = new Map(); let n = 0;
  return {
    sessions,
    answer: (url, init) => {
      if (!url.startsWith("https://api.tryspeed.com/checkout-sessions")) return undefined;
      assert.equal(init.headers.Authorization, `Basic ${btoa("sk_test:")}`);
      if (init.method === "POST") { const id = `cs_${++n}`; sessions.set(id, { id, status: "unpaid", body: JSON.parse(init.body) }); return reply({ id, url: `https://checkout.tryspeed.com/${id}` }); }
      const s = sessions.get(url.split("/").pop());
      return s ? reply({ id: s.id, status: s.status, payments: s.status === "paid" ? [{ id: "pay_1" }] : [] }) : reply({}, 404);
    },
  };
};
const use = (...fakes) => { outside.answer = (u, i) => { for (const f of fakes) { const r = f.answer(u, i); if (r) return r; } return undefined; }; };
const addProduct = (s, slug = "guide") => s.db.raw.prepare("INSERT INTO products (id, title, slug, price, currency, created_date, updated_date) VALUES ('p1', 'The Guide', ?, 5, 'USD', 'now', 'now')").run(slug);

test("the webhook signature: right secret yes, wrong secret, tampered body or no header no", async () => {
  const body = JSON.stringify({ type: "InvoiceSettled", data: { id: "x" } });
  assert.equal(await verifyWebhookSignature("whsec-test", body, sign(body)), true);
  assert.equal(await verifyWebhookSignature("whsec-test", body, sign(body).slice(7)), true, "without the sha256= prefix");
  assert.equal(await verifyWebhookSignature("whsec-test", body, sign(body, "other")), false);
  assert.equal(await verifyWebhookSignature("whsec-test", `${body} `, sign(body)), false);
  assert.equal(await verifyWebhookSignature("whsec-test", body, ""), false);
  assert.equal(await verifyWebhookSignature("", body, sign(body, "")), false, "no secret set: nothing passes");
  assert.equal(await verifyWebhookSignature("whsec-test", body, "sha256=zz"), false);
});

test("status mapping is the old one", () => {
  for (const s of ["Settled", "Paid", "Complete", "Confirmed", "Processing"]) assert.deepEqual(mapStatus(s), { internal: "paid", settled: true });
  assert.equal(mapStatus("Expired").internal, "expired");
  assert.equal(mapStatus("Invalid").internal, "failed");
  assert.equal(mapStatus("New").internal, "new");
});

test("paywall: buy a product with BTCPay, poll until settled, then access and a receipt, once", async () => {
  const s = site(), b = fakeBtcpay(); use(b); addProduct(s);
  const a = await s.member(), other = await s.member();
  const products = await a.call(`/api/entities/Product?q=${encodeURIComponent(JSON.stringify({ slug: "guide" }))}`);
  assert.equal(products.data[0].id, "p1");
  assert.equal((await s.visitor().call("/api/functions/createBtcpayInvoice", { productId: "p1" })).status, 401, "needs an account");
  const inv = await a.call("/api/functions/createBtcpayInvoice", { productId: "p1", redirectUrl: "https://evil.example/x" });
  assert.equal(inv.status, 200);
  assert.equal(inv.data.lightningInvoice, "lnbc1test");
  assert.equal(inv.data.bitcoinAddress, "bc1qtest");
  assert.equal(b.invoices.get(inv.data.invoiceId).body.amount, "5");
  assert.equal(b.invoices.get(inv.data.invoiceId).body.checkout.redirectURL, undefined, "a redirect off the site is dropped");
  const check = (v) => v.call("/api/functions/checkBtcpayInvoiceStatus", { invoiceRecordId: inv.data.invoiceRecordId });
  assert.equal((await check(other)).status, 403, "only the buyer may check");
  assert.equal((await check(a)).data.settled, false);
  assert.equal((await a.call(`/api/entities/Access?q=${encodeURIComponent(JSON.stringify({ user_id: a.me.id, product_id: "p1" }))}`)).data.length, 0);
  b.invoices.get(inv.data.invoiceId).status = "Settled";
  assert.equal((await check(a)).data.settled, true);
  await check(a); // twice: still one of each
  const access = await a.call(`/api/entities/Access?q=${encodeURIComponent(JSON.stringify({ user_id: a.me.id, product_id: "p1" }))}`);
  assert.equal(access.data.length, 1);
  const receipts = await a.call(`/api/entities/Receipt?q=${encodeURIComponent(JSON.stringify({ invoice_id: inv.data.invoiceRecordId }))}`);
  assert.equal(receipts.data.length, 1);
  assert.equal(receipts.data[0].payment_method, "lightning");
  assert.equal(receipts.data[0].fiat_amount, 5);
  // Someone else asking for that user's access or receipts sees only their own (none).
  assert.equal((await other.call(`/api/entities/Access?q=${encodeURIComponent(JSON.stringify({ user_id: a.me.id }))}`)).data.length, 0);
  assert.equal((await other.call(`/api/entities/Receipt/${receipts.data[0].id}`)).status, 404);
  assert.equal((await s.visitor().call("/api/entities/Access")).status, 401);
});

test("the webhook settles an invoice when signed, and is ignored or refused otherwise", async () => {
  const s = site(), b = fakeBtcpay(); use(b); addProduct(s);
  const a = await s.member();
  const inv = await a.call("/api/functions/createBtcpayInvoice", { productId: "p1" });
  const body = JSON.stringify({ type: "InvoiceSettled", invoiceId: inv.data.invoiceId, data: { id: inv.data.invoiceId } });
  const hook = (raw, sig, path = "/api/btcpay/webhook") => s.visitor().call(path, undefined, { method: "POST", raw, headers: { "BTCPay-Sig": sig, origin: "https://pay.example.org" } });
  assert.equal((await hook(body, sign(body, "wrong"))).status, 401);
  assert.equal((await hook(body, "")).status, 401);
  const other = JSON.stringify({ type: "InvoiceCreated", data: { id: inv.data.invoiceId } });
  assert.equal((await hook(other, sign(other))).data.ignored, true);
  const ok = await hook(body, sign(body));
  assert.deepEqual(ok.data, { ok: true, settled: true });
  assert.equal((await hook(body, sign(body), "/api/functions/btcpayWebhook")).data.duplicate, true, "the old address works too, and a repeat changes nothing");
  assert.equal(s.db.raw.prepare("SELECT COUNT(*) AS n FROM receipts").get().n, 1);
  assert.equal(s.db.raw.prepare("SELECT status FROM invoices").get().status, "paid");
  const unknown = JSON.stringify({ type: "InvoiceSettled", data: { id: "nope" } });
  assert.equal((await hook(unknown, sign(unknown))).status, 404);
});

test("debates: pay the membership, then post; a paid post creates its debate exactly once", async () => {
  const s = site(), sp = fakeSpeed(); use(sp);
  const a = await s.member();
  assert.equal((await a.call("/api/functions/checkDebateMembership", {})).data.paid, false);
  assert.equal((await a.call("/api/functions/createDebate", { topic: "Bitcoin fixes this" })).status, 403, "members only");
  const m = await a.call("/api/functions/createDebateInvoice", { action: "membership" });
  assert.equal(m.data.amountSats, 2100);
  assert.equal(sp.sessions.get(m.data.invoiceId).body.amount, 2100);
  const poll = (id) => a.call("/api/functions/checkDebateInvoiceStatus", { debateRecordId: id });
  assert.equal((await poll(m.data.debateRecordId)).data.settled, false);
  sp.sessions.get(m.data.invoiceId).status = "paid";
  const paid = await poll(m.data.debateRecordId);
  assert.equal(paid.data.settled, true);
  assert.match(paid.data.receiptId, /^DR-/);
  assert.equal((await a.call("/api/functions/checkDebateMembership", {})).data.paid, true);

  const created = await a.call("/api/functions/createDebate", { topic: "Bitcoin fixes this", side: "con" });
  assert.equal(created.status, 200);
  const d = await s.visitor().call(`/api/entities/Debate/${created.data.id}`);
  assert.equal(d.data.arguments[0].side, "con");
  assert.equal(d.data.proposer_id, a.me.id);

  const post = await a.call("/api/functions/createDebateInvoice", { action: "post", topic: "Fiat is a liminal state" });
  sp.sessions.get(post.data.invoiceId).status = "paid";
  await Promise.all([poll(post.data.debateRecordId), poll(post.data.debateRecordId)]);
  await poll(post.data.debateRecordId);
  assert.equal(s.db.raw.prepare("SELECT COUNT(*) AS n FROM debates WHERE topic = 'Fiat is a liminal state'").get().n, 1);

  const comment = await a.call("/api/functions/createDebateInvoice", { action: "comment", debateId: created.data.id, commentText: "Good point" });
  assert.equal(comment.data.amountSats, 21);
  assert.equal((await a.call("/api/functions/createDebateInvoice", { action: "comment", debateId: created.data.id })).status, 400);
  assert.equal((await a.call("/api/functions/createDebateInvoice", { action: "steal" })).status, 400);
});

test("a BTCPay webhook can also settle a debate payment", async () => {
  const s = site(), sp = fakeSpeed(); use(sp);
  const a = await s.member();
  const m = await a.call("/api/functions/createDebateInvoice", { action: "membership" });
  const body = JSON.stringify({ type: "InvoiceSettled", data: { id: m.data.invoiceId } });
  const r = await s.visitor().call("/api/btcpay/webhook", undefined, { method: "POST", raw: body, headers: { "BTCPay-Sig": sign(body) } });
  assert.equal(r.data.settled, true);
  assert.equal((await a.call("/api/functions/checkDebateMembership", {})).data.paid, true);
});

test("debate edits: members change only their own vote and arguments, and take only an empty side", async () => {
  const s = site(), sp = fakeSpeed(); use(sp);
  const join = async () => { const v = await s.member(); const m = await v.call("/api/functions/createDebateInvoice", { action: "membership" }); sp.sessions.get(m.data.invoiceId).status = "paid"; await v.call("/api/functions/checkDebateInvoiceStatus", { debateRecordId: m.data.debateRecordId }); return v; };
  const a = await join(), b = await join(), stranger = await s.member();
  const id = (await a.call("/api/functions/createDebate", { topic: "Sound money" })).data.id;
  const get = async () => (await s.visitor().call(`/api/entities/Debate/${id}`)).data;
  const patch = (v, body) => v.call(`/api/entities/Debate/${id}`, body, { method: "PATCH" });

  assert.equal((await patch(stranger, { votes: [{ user_id: stranger.me.id, value: 1 }] })).status, 403, "not a member");
  assert.equal((await patch(b, { votes: [{ user_id: b.me.id, value: 1 }] })).status, 200);
  assert.equal((await patch(a, { votes: [{ user_id: a.me.id, value: -1 }] })).status, 403, "dropping someone else's vote");
  assert.equal((await patch(a, { votes: [...(await get()).votes, { user_id: a.me.id, value: -1 }] })).status, 200);
  assert.equal((await get()).votes.length, 2);

  const args = (await get()).arguments;
  const mine = { id: "c-1", author_id: b.me.id, author_name: "B", side: "comment", text: "Agreed", note: null, created_date: "x" };
  assert.equal((await patch(b, { arguments: [...args, { ...mine, author_id: a.me.id }] })).status, 403, "writing as someone else");
  assert.equal((await patch(b, { arguments: [] })).status, 403, "deleting someone else's argument");
  assert.equal((await patch(b, { arguments: [{ ...args[0], text: "changed" }] })).status, 403, "editing");
  assert.equal((await patch(b, { arguments: [...args, mine] })).status, 200);
  assert.equal((await patch(b, { arguments: args })).status, 200, "taking back their own");

  assert.equal((await patch(b, { proposer_id: b.me.id, proposer_name: "B" })).status, 403, "the proposer side is taken");
  assert.equal((await patch(b, { challenger_id: b.me.id, challenger_name: "B", status: "engaged" })).status, 200);
  assert.equal((await patch(a, { challenger_id: null, status: "open" })).status, 403, "only the occupant leaves");
  assert.equal((await patch(b, { status: "closed" })).status, 403);
  assert.equal((await s.visitor().call(`/api/entities/Debate/${id}`, undefined, { method: "DELETE" })).status, 401);
  assert.equal((await b.call(`/api/entities/Debate/${id}`, undefined, { method: "DELETE" })).status, 403);
  assert.equal((await a.call(`/api/entities/Debate/${id}`, undefined, { method: "DELETE" })).status, 200);
});

test("donations need no account, and USD is turned into BTC first", async () => {
  const s = site(), b = fakeBtcpay();
  outside.answer = (u, i) => (u.startsWith("https://api.coingecko.com/") ? reply({ bitcoin: { usd: 100000 } }) : b.answer(u, i));
  const r = await s.visitor().call("/api/functions/createDonationInvoice", { amount: 50, currency: "usd" });
  assert.equal(r.status, 200);
  const sent = [...b.invoices.values()][0].body;
  assert.equal(sent.currency, "BTC");
  assert.equal(sent.amount, "0.0005");
  assert.equal((await s.visitor().call("/api/functions/createDonationInvoice", { amount: -1 })).status, 400);
});

test("only an admin writes products and weekly posts through the entity routes", async () => {
  const s = site(), a = await s.member();
  assert.equal((await a.call("/api/entities/Product", { title: "X", slug: "x", price: 1 })).status, 403);
  s.makeAdmin(a.email);
  const r = await a.call("/api/entities/Product", { title: "X", slug: "x", price: 1 });
  assert.equal(r.status, 200);
  assert.equal(r.data.protected, true);
  assert.equal((await a.call("/api/entities/User")).status, 404, "no user list");
});
