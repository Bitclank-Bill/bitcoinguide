// Sign-ins, from My Go-To's session.js (which came from Nohoch): a random token in a host-only HttpOnly cookie, kept in
// D1 only as its SHA-256, renewed by use and touched at most every TOUCH_MS. My Go-To's sides, apps and devices are gone.
import { isSecureOrigin, parseCookies, serializeCookie, sessionCookieName } from "./cookies.js";
import { randomToken, sha256Hex } from "./crypto.js";
import { json } from "./http.js";

export const SESSION_MS = 90 * 24 * 3600 * 1000;
const TOUCH_MS = 10 * 60 * 1000;

const cookieFor = (env, token, ms) => serializeCookie(sessionCookieName(env.SITE_ORIGIN), token, { maxAge: Math.floor(ms / 1000), secure: isSecureOrigin(env.SITE_ORIGIN) });
export const signedIn = (c, token) => { if (!token) return json({ error: { code: "bad_signin", message: "Invalid email or password" } }, 401); const r = json({ ok: true }); r.headers.append("set-cookie", cookieFor(c.env, token, SESSION_MS)); return r; };
export const signedOut = (c) => { const r = json({ ok: true }); r.headers.append("set-cookie", cookieFor(c.env, "", 0)); return r; };

/** A session for `userId`, only while `hash` is still their password's (a reset in between ends it). */
export const createSession = async (db, userId, hash, now = Date.now()) => {
  const token = randomToken(), key = await sha256Hex(token);
  const r = await db.prepare(`INSERT INTO sessions (token_hash, user_id, created_at, expires_at, last_used_at)
    SELECT ?1, ?2, ?3, ?4, ?3 WHERE EXISTS (SELECT 1 FROM users WHERE id = ?2 AND hash = ?5)`).bind(key, userId, now, now + SESSION_MS, hash).run();
  return r.meta?.changes ? token : null;
};

/** The signed-in user's row plus `tokenHash`, or null. */
export const readSession = async (request, env, now = Date.now()) => {
  const token = parseCookies(request.headers.get("cookie")).get(sessionCookieName(env.SITE_ORIGIN));
  if (!token || token.length > 64) return null;
  const tokenHash = await sha256Hex(token);
  const row = await env.DB.prepare("SELECT s.expires_at, s.last_used_at, u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ?1").bind(tokenHash).first();
  if (!row) return null;
  if (row.expires_at <= now) { await endSession(env.DB, tokenHash); return null; }
  if (now - row.last_used_at >= TOUCH_MS) {
    try { await env.DB.prepare("UPDATE sessions SET last_used_at = ?2, expires_at = ?3 WHERE token_hash = ?1").bind(tokenHash, now, now + SESSION_MS).run(); } catch { /* next time */ }
  }
  const { expires_at, last_used_at, ...user } = row;
  return { ...user, tokenHash };
};

export const endSession = (db, tokenHash) => db.prepare("DELETE FROM sessions WHERE token_hash = ?1").bind(tokenHash).run();
export const endOtherSessions = (db, userId, keep) => db.prepare("DELETE FROM sessions WHERE user_id = ?1 AND token_hash != ?2").bind(userId, keep).run();
export const purgeSessions = (db, now = Date.now()) => db.batch([
  db.prepare("DELETE FROM sessions WHERE expires_at <= ?1").bind(now),
  db.prepare("DELETE FROM mail_codes WHERE expires_at <= ?1").bind(now),
]);
