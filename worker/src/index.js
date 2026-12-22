// The Bitcoin Guide on Cloudflare: this Worker serves the built site (dist/, the ASSETS binding) and the API under /api.
// D1 (DB) holds the data, R2 (FILES) the uploads and the big media, and two Cron Triggers do what the Base44 workflows did.
import { clientIp, fromSite, json, readBody, refusal, Problem } from "./http.js";
import { readSession, purgeSessions } from "./session.js";
import { purgeTries } from "./guard.js";
import * as accounts from "./accounts.js";
import { btcpayWebhook, entityRoute, FUNCTIONS, sendEmailRoute, serveR2, uploadRoute } from "./routes.js";
import { llmRoute } from "./llm.js";
import { createWeeklyPost, refreshBip110Status } from "./weekly.js";

export const BODY_MAX = 64 * 1024;
// The two Base44 workflows, as Cron Triggers (UTC). wrangler.jsonc lists the same two.
export const CRONS = {
  BIP110: "0 11,23 * * *", // "BIP-110 Status Refresh": 06:00 and 18:00 America/Cancun (UTC-5 all year)
  WEEKLY: "0 17 * * 0,3", // "This Week in Bitcoin": Sunday and Wednesday 09:00 America/Vancouver in winter (10:00 in summer)
};

const AUTH = {
  "POST /api/auth/register": accounts.register,
  "POST /api/auth/resend": accounts.resend,
  "POST /api/auth/verify": accounts.verify,
  "POST /api/auth/login": accounts.login,
  "POST /api/auth/logout": accounts.logout,
  "POST /api/auth/forgot": accounts.forgot,
  "POST /api/auth/reset": accounts.reset,
  "GET /api/auth/me": accounts.me,
  "PATCH /api/auth/me": (c) => (c.me ? accounts.updateMe(c) : refusal("auth_required", 401, "Not signed in")),
};

const api = async (request, env, ctx, url) => {
  const method = request.method, path = url.pathname;
  const later = (p) => ctx.waitUntil(Promise.resolve(p).catch((e) => console.error(JSON.stringify({ app: "bg", error: "later", message: String(e?.message || e).slice(0, 200) }))));
  const c = { env, db: env.DB, request, url, ip: clientIp(request), now: Date.now(), later, body: {}, me: null };

  // BTCPay calls this one itself: no Origin, a signature instead.
  if (method === "POST" && (path === "/api/btcpay/webhook" || path === "/api/functions/btcpayWebhook")) {
    const raw = await readBody(request, 256 * 1024);
    if (raw === null) return refusal("too_big", 413, "Too big");
    return btcpayWebhook({ ...c, rawBody: raw });
  }
  if (method !== "GET" && method !== "HEAD" && !fromSite(request, env.SITE_ORIGIN)) return refusal("bad_origin", 403, "Forbidden");
  c.me = await readSession(request, env, c.now);

  if (method === "POST" && path === "/api/integrations/upload") return uploadRoute(c);
  if (method === "POST" || method === "PATCH" || method === "PUT") {
    const raw = await readBody(request, BODY_MAX);
    if (raw === null) return refusal("too_big", 413, "Too big");
    try { c.body = raw ? JSON.parse(raw) : {}; } catch { return refusal("bad_json", 400, "Not JSON"); }
    if (!c.body || typeof c.body !== "object" || Array.isArray(c.body)) return refusal("bad_json", 400, "Not JSON");
  }

  const auth = AUTH[`${method} ${path}`];
  if (auth) return auth(c);
  let m;
  if (method === "POST" && (m = /^\/api\/functions\/([A-Za-z0-9]+)$/.exec(path))) {
    const fn = Object.hasOwn(FUNCTIONS, m[1]) ? FUNCTIONS[m[1]] : null;
    return fn ? fn(c) : refusal("not_found", 404, "No such function");
  }
  if ((m = /^\/api\/entities\/([A-Za-z0-9]+)(?:\/([A-Za-z0-9_-]{1,64}))?$/.exec(path))) return entityRoute(c, m[1], m[2]);
  if (method === "POST" && path === "/api/integrations/llm") return llmRoute(c);
  if (method === "POST" && path === "/api/integrations/send-email") return sendEmailRoute(c);
  if (method === "GET" && path === "/api/health") return json({ ok: true });
  return refusal("not_found", 404, "Not found");
};

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    try {
      if (url.pathname.startsWith("/api/")) return await api(request, env, ctx, url);
      if ((request.method === "GET" || request.method === "HEAD") && url.pathname.startsWith("/media/")) return await serveR2(env, request, `media/${decodeURIComponent(url.pathname.slice(7))}`);
      if ((request.method === "GET" || request.method === "HEAD") && url.pathname.startsWith("/files/")) return await serveR2(env, request, `uploads/${decodeURIComponent(url.pathname.slice(7))}`);
      return env.ASSETS.fetch(request);
    } catch (e) {
      if (e instanceof Problem) return refusal(e.code, e.status, e.message);
      console.error(JSON.stringify({ app: "bg", error: "unhandled", path: url.pathname, message: String(e?.message || e).slice(0, 200) }));
      return refusal("server_error", 500, String(e?.message || "Something went wrong").slice(0, 200));
    }
  },

  async scheduled(event, env, ctx) {
    const jobs = [purgeSessions(env.DB), purgeTries(env.DB)];
    if (event.cron === CRONS.BIP110) jobs.push(refreshBip110Status(env));
    if (event.cron === CRONS.WEEKLY) jobs.push(createWeeklyPost(env, {}, new Date(event.scheduledTime || Date.now())));
    ctx.waitUntil(Promise.allSettled(jobs).then((r) => r.forEach((x) => x.status === "rejected" && console.error(JSON.stringify({ app: "bg", error: "cron", cron: event.cron, message: String(x.reason?.message || x.reason).slice(0, 200) })))));
  },
};
