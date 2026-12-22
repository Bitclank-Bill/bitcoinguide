// The old Base44 entities as D1 tables (migrations/0001_start.sql): one small set of helpers so the ported functions
// read almost as before (get, find, insert, update). Rows come back as the pages knew them: JSON columns parsed, 0/1
// columns as true/false, with id, created_date and updated_date.

export const ENTITIES = {
  User: { table: "users", cols: ["email", "full_name", "role", "debate_name", "debate_avatar", "debate_hide_email", "debate_notify", "verified_at"], bool: ["debate_hide_email", "debate_notify"] },
  Product: { table: "products", cols: ["title", "slug", "description", "price", "currency", "protected", "store_id"], bool: ["protected"] },
  Invoice: { table: "invoices", cols: ["order_id", "btcpay_invoice_id", "product_id", "product_name", "user_id", "user_email", "amount", "currency", "btc_amount", "status", "payment_method", "checkout_url", "lightning_invoice", "bitcoin_address", "transaction_id", "settled_date"] },
  Access: { table: "access", cols: ["user_id", "product_id", "expires"] },
  Receipt: { table: "receipts", cols: ["invoice_id", "receipt_number", "product_id", "product_name", "user_id", "user_email", "btc_amount", "fiat_amount", "currency", "payment_method", "transaction_id", "store_name", "btcpay_invoice_id"] },
  Debate: { table: "debates", cols: ["topic", "proposer_id", "proposer_name", "challenger_id", "challenger_name", "status", "time_limit", "parent_debate_id", "arguments", "votes", "created_by"], json: ["arguments", "votes"] },
  DebatePayment: { table: "debate_payments", cols: ["btcpay_invoice_id", "order_id", "action_type", "user_id", "user_email", "user_name", "debate_id", "topic", "comment_text", "amount_sats", "status", "payment_method", "checkout_url", "lightning_invoice", "bitcoin_address", "transaction_id", "receipt_id", "result_debate_id", "result_argument_id", "settled_date"] },
  WeeklyBitcoin: { table: "weekly_bitcoin", cols: ["week_of", "title", "summary", "items"], json: ["items"] },
  Bip110Status: { table: "bip110_status", cols: ["signalRate", "signalingBlocks", "periodBlocks", "blocksLeft", "daysLeft", "periodProgress", "signalsNeeded", "summary", "sourceUrl"] },
};

/** 24 hex characters, like the ids the pages had before. */
export const newId = () => [...crypto.getRandomValues(new Uint8Array(12))].map((b) => b.toString(16).padStart(2, "0")).join("");
export const nowIso = () => new Date().toISOString();

const spec = (name) => { const s = ENTITIES[name]; if (!s) throw new Error(`unknown entity ${name}`); return s; };
const toDb = (s, k, v) => (s.json?.includes(k) ? JSON.stringify(v ?? []) : s.bool?.includes(k) ? (v ? 1 : 0) : v === undefined ? null : v);

export const rowOut = (name, row) => {
  if (!row) return null;
  const s = spec(name), out = { ...row };
  for (const k of s.json || []) { try { out[k] = JSON.parse(row[k] || "[]"); } catch { out[k] = []; } }
  for (const k of s.bool || []) out[k] = !!row[k];
  if (name === "User") { delete out.salt; delete out.hash; delete out.iterations; }
  return out;
};

export const get = async (db, name, id) => rowOut(name, await db.prepare(`SELECT * FROM ${spec(name).table} WHERE id = ?1`).bind(String(id ?? "")).first());

/** `where`: { column: value } (equality only). `sort`: "column" or "-column". */
export const find = async (db, name, where = {}, { sort = "-created_date", limit = 100 } = {}) => {
  const s = spec(name), keys = Object.keys(where).filter((k) => [...s.cols, "id", "created_date", "updated_date"].includes(k));
  const by = String(sort || "-created_date").replace(/^-/, "");
  const order = [...s.cols, "created_date", "updated_date"].includes(by) ? `${by} ${String(sort).startsWith("-") ? "DESC" : "ASC"}` : "created_date DESC";
  const sql = `SELECT * FROM ${s.table}${keys.length ? ` WHERE ${keys.map((k, i) => `${k} IS ?${i + 1}`).join(" AND ")}` : ""} ORDER BY ${order}, rowid DESC LIMIT ${Math.min(Math.max(Number(limit) || 100, 1), 500)}`;
  const vals = keys.map((k) => toDb(s, k, where[k]));
  return (await db.prepare(sql).bind(...vals).all()).results.map((r) => rowOut(name, r));
};

export const insert = async (db, name, data) => {
  const s = spec(name), now = nowIso(), id = data.id || newId();
  const keys = Object.keys(data).filter((k) => s.cols.includes(k) && data[k] !== undefined);
  await db.prepare(`INSERT INTO ${s.table} (id, created_date, updated_date${keys.map((k) => `, ${k}`).join("")}) VALUES (?1, ?2, ?2${keys.map((_, i) => `, ?${i + 3}`).join("")})`)
    .bind(id, now, ...keys.map((k) => toDb(s, k, data[k]))).run();
  return get(db, name, id);
};

/** The statement for an update, for a batch; `where` adds conditions (e.g. "status != 'paid'"). */
export const updateStatement = (db, name, id, data, where = "") => {
  const s = spec(name), keys = Object.keys(data).filter((k) => s.cols.includes(k) && data[k] !== undefined);
  return db.prepare(`UPDATE ${s.table} SET updated_date = ?2${keys.map((k, i) => `, ${k} = ?${i + 3}`).join("")} WHERE id = ?1${where ? ` AND ${where}` : ""}`)
    .bind(String(id), nowIso(), ...keys.map((k) => toDb(s, k, data[k])));
};
export const update = async (db, name, id, data, where = "") => { const r = await updateStatement(db, name, id, data, where).run(); return r.meta?.changes ? get(db, name, id) : null; };
export const remove = (db, name, id) => db.prepare(`DELETE FROM ${spec(name).table} WHERE id = ?1`).bind(String(id)).run();
