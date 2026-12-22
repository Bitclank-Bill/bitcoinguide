// The whole Worker for a test: real routes, real SQL (memoryD1 runs the migration), an R2 and mail kept in memory, and
// every outside service (BTCPay, Speed, Anthropic, GitHub) answered by stand-ins the test sets. Nothing reaches the network.
import { memoryD1 } from "./cloudflare-host.mjs";
const { default: worker } = await import("../src/index.js");
export { worker };
export const ORIGIN = "http://localhost:8797";

export const outbox = [];
export const mail = { to: (email) => outbox.filter((m) => m.to === email), code: (email) => /code is (\d{6})/.exec(outbox.findLast((m) => m.to === email)?.text || "")?.[1] || null, resetToken: (email) => /reset-password\?token=(\S+)/.exec(outbox.findLast((m) => m.to === email)?.text || "")?.[1] || null };
/** Outside services: `outside.answer = (url, init) => Response | undefined`. Every call is kept in `outside.calls`. */
export const outside = { answer: null, calls: [] };
globalThis.fetch = async (url, init = {}) => {
  const u = String(url?.url || url);
  if (u === "http://mail.local/") { outbox.push(JSON.parse(init.body)); return new Response("ok"); }
  outside.calls.push({ url: u, init });
  const r = outside.answer?.(u, init);
  if (r) return r;
  throw new Error(`a test reached for ${u}`);
};
export const reply = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });

const memoryR2 = () => {
  const store = new Map();
  return {
    store,
    put: async (key, value, { httpMetadata } = {}) => { store.set(key, { bytes: new Uint8Array(value), httpMetadata }); },
    get: async (key) => { const o = store.get(key); return o ? { body: o.bytes, size: o.bytes.length, httpEtag: '"e"', writeHttpMetadata: (h) => o.httpMetadata?.contentType && h.set("content-type", o.httpMetadata.contentType) } : null; },
  };
};

export const site = (more = {}) => {
  const db = memoryD1(new URL("../migrations/", import.meta.url)), jobs = [];
  const env = { ENVIRONMENT: "local", SITE_ORIGIN: ORIGIN, MAIL_LOCAL: "http://mail.local/", MAILS_DAY: "9999", MAILS_PLACE: "9999", DB: db, FILES: memoryR2(), ASSETS: { fetch: async () => new Response("page") },
    BTCPAY_HOST: "https://pay.example.org", BTCPAY_STORE_ID: "store1", BTCPAY_API_KEY: "test-key", BTCPAY_WEBHOOK_SECRET: "whsec-test", SPEED_SECRET_KEY: "sk_test", ANTHROPIC_API_KEY: "test-anthropic", ...more };
  const ctx = { waitUntil: (p) => jobs.push(p) };
  const settle = async () => { while (jobs.length) await jobs.shift(); };
  let ips = 0;
  const visitor = () => {
    const jar = new Map(), ip = `10.0.${++ips}.1`;
    const call = async (path, body, { method = body === undefined ? "GET" : "POST", headers = {}, raw } = {}) => {
      const h = { "cf-connecting-ip": ip, ...(method !== "GET" ? { origin: ORIGIN } : {}), ...(jar.size ? { cookie: [...jar].map(([k, v]) => `${k}=${v}`).join("; ") } : {}), ...(body !== undefined && !raw ? { "content-type": "application/json" } : {}), ...headers };
      const r = await worker.fetch(new Request(ORIGIN + path, { method, headers: h, body: raw ?? (body === undefined ? undefined : JSON.stringify(body)) }), env, ctx);
      for (const set of r.headers.getSetCookie()) { const [k, v] = set.split(";")[0].split("="); if (v) jar.set(k, v); else jar.delete(k); }
      await settle();
      const text = await r.text(); let data = null; try { data = JSON.parse(text); } catch { /* not JSON */ }
      return { status: r.status, data, text, code: data?.error?.code, headers: r.headers };
    };
    return { call, jar, ip };
  };
  /** A verified, signed-in visitor. */
  let n = 0;
  const member = async (email = `person${++n}@mail.test`, password = "correct horse battery") => {
    const v = visitor();
    await v.call("/api/auth/register", { email, password });
    await v.call("/api/auth/verify", { email, code: mail.code(email) });
    const me = (await v.call("/api/auth/me")).data;
    return { ...v, email, password, me };
  };
  const makeAdmin = (email) => db.raw.prepare("UPDATE users SET role = 'admin' WHERE email = ?").run(email);
  return { env, db, ctx, settle, visitor, member, makeAdmin };
};
