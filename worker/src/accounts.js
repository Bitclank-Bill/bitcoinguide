// Accounts: email and password, with a 6-digit code mailed to confirm the address (the Register page asks for it) and a
// new-password link. Passwords, tries and locks go through guard.js and sessions through session.js, both from My Go-To.
// Signing up never says whether an address already has an account; neither does "forgot password".
import { json, refusal } from "./http.js";
import { bump, DECOY_SALT, guarded, hex, PASS_MAX, PASS_MIN, PBKDF2_ROUNDS, placeOf, sameBytes, slowHash, unhex, weakPass } from "./guard.js";
import { randomToken, sha256Hex } from "./crypto.js";
import { createSession, endOtherSessions, endSession, signedIn, signedOut } from "./session.js";
import { newId, nowIso, rowOut } from "./db.js";
import { hasMail, resetMail, roomForAddress, roomToMail, send, verifyMail } from "./mail.js";

export const SIGNUPS_PER_HOUR = 20, SIGNINS_PER_QUARTER = 40, FORGOTS_PER_HOUR = 10, CODE_TRIES = 5;
export const VERIFY_MS = 30 * 60000, RESET_MS = 3600000;
// Addresses set aside for examples (RFC 2606): never a real mailbox, so the real site takes none.
const SAMPLE = /[@.](?:test|example|invalid|localhost|example\.(?:com|net|org))$/;

export const cleanEmail = (v) => { const e = String(v || "").trim().toLowerCase(); return e.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) ? e : null; };
const passwordProblem = (p, email) => (typeof p !== "string" || p.length < PASS_MIN || p.length > PASS_MAX ? `Password must be ${PASS_MIN} to ${PASS_MAX} characters` : weakPass(p) || p.trim().toLowerCase() === email ? "That password is too easy to guess" : null);
const passwordHash = async (pass) => { const salt = crypto.getRandomValues(new Uint8Array(16)); return { salt: hex(salt), hash: hex(await slowHash(pass, salt)) }; };
const compare = (row, given) => async (within) => sameBytes(await slowHash(String(given || "").slice(0, PASS_MAX), within ? unhex(row.salt) : DECOY_SALT, within ? row.iterations : PBKDF2_ROUNDS), within ? unhex(row.hash) : new Uint8Array(32).fill(1)) && within;

/** What a page may know about the signed-in person: the fields the old User entity had, never the password's salt or hash. */
export const publicUser = (u) => { const r = rowOut("User", u); return { id: r.id, email: r.email, full_name: r.full_name, role: r.role, debate_name: r.debate_name, debate_avatar: r.debate_avatar, debate_hide_email: r.debate_hide_email, debate_notify: r.debate_notify, verified: !!r.verified_at, created_date: r.created_date, updated_date: r.updated_date }; };

const sixDigits = () => String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(6, "0");
const codeKey = (userId, code) => sha256Hex(`verify:${userId}:${code}`);

/** A new code for this account (the old one stops working) and the mail with it. Counted per address and for the site. */
const mailCode = async (c, user) => {
  const { env, db, ip, now } = c;
  if (!(await roomForAddress(db, user.email, 6, now)) || !(await roomToMail(env, db, ip, now))) return;
  const code = sixDigits();
  await db.batch([
    db.prepare("DELETE FROM mail_codes WHERE user_id = ?1 AND kind = 'verify'").bind(user.id),
    db.prepare("INSERT INTO mail_codes (code_hash, user_id, kind, expires_at) VALUES (?1, ?2, 'verify', ?3)").bind(await codeKey(user.id, code), user.id, now + VERIFY_MS),
  ]);
  await send(env, { to: user.email, ...verifyMail(code) });
};

/**
 * POST /api/auth/register { email, password }. A new address: an account waiting for its code. An address whose account
 * never typed its code: the password is replaced and a new code sent (whoever reads the mailbox owns it). A confirmed
 * address: the same answer, and no change. So the answer never tells who has an account.
 */
export const register = async (c) => {
  const { env, db, body, ip, now, later } = c;
  if (!(await bump(db, "signup", await placeOf(ip), SIGNUPS_PER_HOUR, 3600000, now))) return refusal("rate_limited", 429, "Too many sign-ups from here. Try again in an hour.", { retryAfter: 3600 });
  const email = cleanEmail(body.email);
  if (!email || (env.ENVIRONMENT !== "local" && SAMPLE.test(email))) return refusal("bad_email", 400, "Please enter a valid email address");
  const bad = passwordProblem(body.password, email);
  if (bad) return refusal("bad_password", 400, bad);
  if (!hasMail(env)) return refusal("no_mail", 503, "Sign-up is paused: the site can't send mail yet.");
  const p = await passwordHash(body.password), at = nowIso();
  const old = await db.prepare("SELECT * FROM users WHERE email = ?1").bind(email).first();
  if (old?.verified_at) return json({ ok: true, needsCode: true });
  if (old) await db.prepare("UPDATE users SET salt = ?2, hash = ?3, iterations = ?4, updated_date = ?5 WHERE id = ?1 AND verified_at IS NULL").bind(old.id, p.salt, p.hash, PBKDF2_ROUNDS, at).run();
  else await db.prepare("INSERT INTO users (id, email, salt, hash, iterations, created_date, updated_date) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?6) ON CONFLICT (email) DO NOTHING").bind(newId(), email, p.salt, p.hash, PBKDF2_ROUNDS, at).run();
  const user = await db.prepare("SELECT * FROM users WHERE email = ?1").bind(email).first();
  if (!user.verified_at) later(mailCode(c, user));
  return json({ ok: true, needsCode: true });
};

/** POST /api/auth/resend { email }: another code, for an account still waiting for one. Same answer either way. */
export const resend = async (c) => {
  const { db, body, ip, now, later } = c, email = cleanEmail(body.email);
  if (!(await bump(db, "resend", await placeOf(ip), 10, 3600000, now))) return refusal("rate_limited", 429, "Too many codes asked for. Try again later.", { retryAfter: 3600 });
  const user = email && await db.prepare("SELECT * FROM users WHERE email = ?1 AND verified_at IS NULL").bind(email).first();
  if (user) later(mailCode(c, user));
  return json({ ok: true });
};

/** POST /api/auth/verify { email, code }: the right code within 30 minutes and five tries confirms the address and signs in. */
export const verify = async (c) => {
  const { db, body, ip, now } = c, email = cleanEmail(body.email), code = String(body.code || "").trim();
  const wrong = () => refusal("bad_code", 400, "Invalid verification code");
  if (!(await bump(db, "verify", await placeOf(ip), 30, 3600000, now))) return refusal("rate_limited", 429, "Too many tries. Try again later.", { retryAfter: 3600 });
  if (!email || !/^\d{6}$/.test(code)) return wrong();
  const user = await db.prepare("SELECT * FROM users WHERE email = ?1 AND verified_at IS NULL").bind(email).first();
  if (!user) return wrong();
  const row = await db.prepare("UPDATE mail_codes SET tries = tries + 1 WHERE user_id = ?1 AND kind = 'verify' AND expires_at > ?2 AND tries < ?3 RETURNING code_hash").bind(user.id, now, CODE_TRIES).first();
  if (!row || row.code_hash !== await codeKey(user.id, code)) return wrong();
  await db.batch([
    db.prepare("UPDATE users SET verified_at = ?2, updated_date = ?3 WHERE id = ?1").bind(user.id, now, nowIso()),
    db.prepare("DELETE FROM mail_codes WHERE user_id = ?1 AND kind = 'verify'").bind(user.id),
  ]);
  return signedIn(c, await createSession(db, user.id, user.hash, now));
};

/** POST /api/auth/login { email, password }. The same answer and the same work for an unknown email, a wrong password or a lock. */
export const login = async (c) => {
  const { db, body, ip, now } = c, email = cleanEmail(body.email);
  const row = email ? await db.prepare("SELECT * FROM users WHERE email = ?1").bind(email).first() : null;
  if (!(await bump(db, "signin", await placeOf(ip), SIGNINS_PER_QUARTER, 15 * 60000, now))) return refusal("rate_limited", 429, "Too many tries. Wait 15 minutes.", { retryAfter: 900 });
  const { ok } = await guarded(db, row ? row.id : null, row ? compare(row, body.password) : compare({}, body.password), now, ip);
  if (!ok) return refusal("bad_signin", 401, "Invalid email or password");
  if (!row.verified_at) return refusal("not_verified", 403, "Please confirm your email first: sign up again with the same email to get a new code.");
  const token = await createSession(db, row.id, row.hash, now);
  return token ? signedIn(c, token) : refusal("bad_signin", 401, "Invalid email or password");
};

export const logout = async (c) => { if (c.me) await endSession(c.db, c.me.tokenHash); return signedOut(c); };

// ?soft=1 (the site's own client): signed out is a plain null, so a visitor's browser console stays free of 401s.
export const me = (c) => (c.me ? json(publicUser(c.me)) : c.url?.searchParams.get("soft") ? json(null) : refusal("auth_required", 401, "Not signed in"));

/** PATCH /api/auth/me: the debate profile only (name, picture, hide email, mails about replies). */
export const updateMe = async (c) => {
  const { db, body, me } = c, set = {};
  if (body.debate_name !== undefined) set.debate_name = String(body.debate_name || "").trim().slice(0, 60);
  if (body.full_name !== undefined) set.full_name = String(body.full_name || "").trim().slice(0, 80);
  if (body.debate_avatar !== undefined) { const a = String(body.debate_avatar || ""); if (a && !/^\/files\/[A-Za-z0-9._/-]{1,200}$/.test(a)) return refusal("bad_avatar", 400, "Upload the picture first"); set.debate_avatar = a; }
  if (body.debate_hide_email !== undefined) set.debate_hide_email = body.debate_hide_email ? 1 : 0;
  if (body.debate_notify !== undefined) set.debate_notify = body.debate_notify ? 1 : 0;
  const keys = Object.keys(set);
  if (keys.length) await db.prepare(`UPDATE users SET updated_date = ?2${keys.map((k, i) => `, ${k} = ?${i + 3}`).join("")} WHERE id = ?1`).bind(me.id, nowIso(), ...keys.map((k) => set[k])).run();
  return json(publicUser(await db.prepare("SELECT * FROM users WHERE id = ?1").bind(me.id).first()));
};

/** POST /api/auth/forgot { email }: always the same answer, at once; whether a mail goes is decided after. */
export const forgot = async (c) => {
  const { env, db, body, ip, now, later } = c, email = cleanEmail(body.email);
  if (!(await bump(db, "forgot", await placeOf(ip), FORGOTS_PER_HOUR, 3600000, now))) return refusal("rate_limited", 429, "Too many requests. Try again in an hour.", { retryAfter: 3600 });
  if (email) later((async () => {
    const user = await db.prepare("SELECT id, email FROM users WHERE email = ?1").bind(email).first();
    if (!user || !(await roomForAddress(db, email, 3, now)) || !(await roomToMail(env, db, ip, now))) return;
    const token = randomToken();
    await db.prepare("INSERT INTO mail_codes (code_hash, user_id, kind, expires_at) VALUES (?1, ?2, 'reset', ?3)").bind(await sha256Hex(`reset:${token}`), user.id, now + RESET_MS).run();
    await send(env, { to: email, ...resetMail(`${env.SITE_ORIGIN}/reset-password?token=${token}`) });
  })());
  return json({ ok: true });
};

/** POST /api/auth/reset { token, password }: a new password from the mailed link. It also confirms the address; every other sign-in ends. */
export const reset = async (c) => {
  const { db, body, now } = c, token = String(body.token || "");
  if (!token || token.length > 64) return refusal("bad_link", 410, "This reset link has expired or was already used");
  const bad = passwordProblem(body.password, null);
  if (bad) return refusal("bad_password", 400, bad);
  const used = await db.prepare("DELETE FROM mail_codes WHERE code_hash = ?1 AND kind = 'reset' AND expires_at > ?2 RETURNING user_id").bind(await sha256Hex(`reset:${token}`), now).first();
  if (!used) return refusal("bad_link", 410, "This reset link has expired or was already used");
  const p = await passwordHash(body.password);
  await db.prepare("UPDATE users SET salt = ?2, hash = ?3, iterations = ?4, verified_at = COALESCE(verified_at, ?5), updated_date = ?6 WHERE id = ?1").bind(used.user_id, p.salt, p.hash, PBKDF2_ROUNDS, now, nowIso()).run();
  await endOtherSessions(db, used.user_id, "");
  await db.batch([
    db.prepare("DELETE FROM mail_codes WHERE user_id = ?1 AND kind = 'reset'").bind(used.user_id),
    db.prepare("DELETE FROM login_tries WHERE login_id = ?1").bind(used.user_id),
  ]);
  return json({ ok: true });
};
