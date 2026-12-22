// Passwords and the guard on every try, copied from My Go-To (go-to-hands/worker/src/guard.js; it came from Nohoch): PBKDF2-SHA256 with a salt each, tries counted per
// account and place BEFORE any hashing, locks that double, and the same work and answer for an unknown email as for a wrong
// password. Added here: `bump`, a plain count in a window, for sign-ups and asks.
import { sha256Hex } from "./crypto.js";

export const PASS_MIN = 8, PASS_MAX = 200;
export const LOCK_AFTER = 5, LOCK_FIRST_MS = 15 * 60000, LOCK_LEVEL_MAX = 3;
export const GLOBAL_PER_HOUR = 30, GLOBAL_WINDOW_MS = 3600000, GLOBAL_PER_DAY = 50, DAY_WINDOW_MS = 86400000, GLOBAL_LOCK_MAX_MS = 24 * 3600000;
/**
 * A PIN or passphrase too easy to guess: shorter than PASS_MIN, one character repeated (000000), a straight run up or down
 * (123456, 654321, abcdef), a short block repeated (121212, 123123), or one of the commonest.
 */
const COMMON = new Set(["password", "passw0rd", "qwerty", "qwertyuiop", "letmein", "password1", "112233", "696969", "abc123", "123abc", "iloveyou"]);
export const weakPass = (p) => {
  const s = String(p || "").toLowerCase();
  if (s.length < PASS_MIN) return true;
  if (COMMON.has(s) || /^(.)\1+$/.test(s)) return true;
  const codes = [...s].map((c) => c.charCodeAt(0)), steps = new Set(codes.slice(1).map((c, i) => c - codes[i]));
  if (steps.size === 1 && (steps.has(1) || steps.has(-1))) return true;
  for (let n = 1; n <= 3; n++) if (s.length % n === 0 && s.length > n && s === s.slice(0, n).repeat(s.length / n)) return true;
  return false;
};
export const PBKDF2_ROUNDS = 100000;

const enc = new TextEncoder();
export const hex = (bytes) => [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
export const unhex = (s) => new Uint8Array((s.match(/../g) || []).map((h) => parseInt(h, 16)));
export const sameBytes = (a, b) => {
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) diff |= (a[i] ?? 0) ^ (b[i] ?? 0);
  return diff === 0;
};

/** PBKDF2-SHA256 of `pass` with `salt` (bytes): 32 bytes. */
export const slowHash = async (pass, salt, rounds = PBKDF2_ROUNDS) => {
  const key = await crypto.subtle.importKey("raw", enc.encode(pass), "PBKDF2", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: rounds }, key, 256));
};

// The salt an unknown name is hashed with, so it takes as long as a real one (and says nothing).
export const DECOY_SALT = new Uint8Array(16).fill(7);

/**
 * Where a try comes from, for the lock: the first three parts of an IPv4 address (a /24), or the first three groups of
 * an IPv6 one (a /48), as http.js `clientIp` gives it. Only a SHA-256 of it is stored.
 */
export const placeOf = async (ip) => {
  const s = String(ip || "local");
  // IPv6 expanded first ("2001:db8::5" and "2001:db8:0:…" are the same place), then its first three groups.
  const v6 = (ip6) => { const [h, t = ""] = ip6.replace(/::\/64$/, "::").toLowerCase().split("::"); const l = h ? h.split(":") : [], r = t ? t.split(":") : []; return [...l, ...Array(Math.max(0, 8 - l.length - r.length)).fill("0"), ...r].map((g) => g.replace(/^0+(?=.)/, "")); };
  const prefix = s.includes(":") ? v6(s).slice(0, 3).join(":") : s.split(".").slice(0, 3).join(".");
  return `ip:${(await sha256Hex(`place:${prefix}`)).slice(0, 24)}`;
};

// The tries, as statements. A place's try is counted and its lock checked in one statement: no row back means locked.
const COUNT_PLACE = `INSERT INTO login_tries (login_id, scope, fails, since, last_at) VALUES (?1, ?2, 1, ?3, ?3)
  ON CONFLICT (login_id, scope) DO UPDATE SET fails = fails + 1, last_at = ?3 WHERE locked_until IS NULL OR locked_until <= ?3
  RETURNING fails`;
// Every place together: a count that starts again each hour, with the lock everywhere checked in the same statement
// (no row back: locked everywhere).
const COUNT_ALL = `INSERT INTO login_tries (login_id, scope, fails, since, last_at) VALUES (?1, '*', 1, ?2, ?2)
  ON CONFLICT (login_id, scope) DO UPDATE SET fails = CASE WHEN since <= ?2 - ?3 THEN 1 ELSE fails + 1 END,
    since = CASE WHEN since <= ?2 - ?3 THEN ?2 ELSE since END, last_at = ?2
  WHERE locked_until IS NULL OR locked_until <= ?2
  RETURNING fails, since`;
// And a count over 24 hours.
const COUNT_DAY = `INSERT INTO login_tries (login_id, scope, fails, since, last_at) VALUES (?1, '*day', 1, ?2, ?2)
  ON CONFLICT (login_id, scope) DO UPDATE SET fails = CASE WHEN since <= ?2 - ?3 THEN 1 ELSE fails + 1 END,
    since = CASE WHEN since <= ?2 - ?3 THEN ?2 ELSE since END, last_at = ?2
  RETURNING fails`;
// Past the hour's ceiling: locked everywhere for 1 hour, doubling each time up to 24 hours; past the day's: 24 hours
// at once (?4 = 1). Only one request sets it.
const LOCK_ALL = `UPDATE login_tries SET fails = 0, since = ?2, lock_level = MIN(lock_level + 1, 6),
    locked_until = ?2 + MIN(?5, CASE WHEN ?4 = 1 THEN ?5 ELSE ?3 * (1 << MIN(lock_level, 5)) END)
  WHERE login_id = ?1 AND scope = '*' AND (locked_until IS NULL OR locked_until <= ?2) AND (fails > ?6 OR ?4 = 1)
  RETURNING locked_until`;
// After a wrong (or refused) try: the place locks once it has LOCK_AFTER, and only one request ever sets the lock.
const LOCK_PLACE = `UPDATE login_tries SET fails = 0, lock_level = MIN(lock_level + 1, ?4), locked_until = ?3 + ?5 * (1 << MIN(lock_level, ?4 - 1))
  WHERE login_id = ?1 AND scope = ?2 AND fails >= ?6 AND (locked_until IS NULL OR locked_until <= ?3)
  RETURNING locked_until`;
// The same work for a name that isn't a login: writes that touch nothing (no row has the id '').
const NOTHING = "UPDATE login_tries SET fails = fails + 1 WHERE login_id = '' AND scope = ?1 RETURNING fails";

/**
 * The guard every password goes through (accounts.js): the try counted for this place
 * and for `id` everywhere BEFORE `compare` runs, in statements that check the locks as they count. `compare(within)`
 * must do the same work whatever `within` says (one slow hash; a decoy when not within the limits) and is only right
 * when `within`. `id` null (no such login or account): the same writes, touching nothing. Returns `{ ok, lockedNow }`
 * (lockedNow: `{ id, until, everywhere }` when a lock started with this try).
 */
export const guarded = async (db, id, compare, now = Date.now(), ip = "local", known = null) => {
  // Somewhere the owner has been signed in already (a remembered device, or the session asking): its own count and its own lock, and no
  // other. Wrong tries made anywhere else slow whoever makes them, never the owner here.
  if (id && known) {
    const mine = await db.prepare(COUNT_PLACE).bind(id, known, now).first(), within = !!mine && mine.fails <= LOCK_AFTER, said = await compare(within), ok = within ? said : false;
    if (ok === "other") await db.prepare("UPDATE login_tries SET fails = MAX(fails - 1, 0) WHERE login_id = ?1 AND scope = ?2").bind(id, known).run();
    else if (ok) await db.prepare("DELETE FROM login_tries WHERE login_id = ?1 AND scope = ?2").bind(id, known).run();
    else await db.prepare(LOCK_PLACE).bind(id, known, now, LOCK_LEVEL_MAX, LOCK_FIRST_MS, LOCK_AFTER).first();
    return { ok: !!ok, lockedNow: null };
  }
  const place = await placeOf(ip);
  // 1. Counted first, before any hashing: this place (its lock checked in the same statement), then everywhere.
  const here = id ? await db.prepare(COUNT_PLACE).bind(id, place, now).first() : await db.prepare(NOTHING).bind(place).first();
  const all = id && here ? await db.prepare(COUNT_ALL).bind(id, now, GLOBAL_WINDOW_MS).first() : await db.prepare(NOTHING).bind("*").first();
  const day = id && here && all ? await db.prepare(COUNT_DAY).bind(id, now, DAY_WINDOW_MS).first() : await db.prepare(NOTHING).bind("*day").first();
  // 2. Compared only within every limit; else the decoy, so every answer costs the same one hash.
  const within = !!(id && here && here.fails <= LOCK_AFTER && all && all.fails <= GLOBAL_PER_HOUR && day && day.fails <= GLOBAL_PER_DAY);
  const said = await compare(within), ok = within ? said : false;
  // 3. One more write: a right one resets this place (and takes its try off the hour's count); a wrong one may lock it.
  if (ok === "other") {
    // The right password of another account with the same address (people.js signIn): this try doesn't count, but the ones before it still do, or it
    // could be used to start the count again.
    await db.prepare("UPDATE login_tries SET fails = MAX(fails - 1, 0) WHERE login_id = ?1 AND scope IN (?2, '*', '*day')").bind(id, place).run();
    return { ok: true, lockedNow: null };
  }
  if (ok) {
    await db.batch([
      db.prepare("DELETE FROM login_tries WHERE login_id = ?1 AND scope = ?2").bind(id, place),
      // The right one: its try comes off the counts, and the doubling everywhere starts again.
      db.prepare("UPDATE login_tries SET fails = MAX(fails - 1, 0), lock_level = CASE WHEN scope = '*' THEN 0 ELSE lock_level END WHERE login_id = ?1 AND scope IN ('*', '*day')").bind(id),
    ]);
    return { ok: true, lockedNow: null };
  }
  const set = await db.prepare(LOCK_PLACE).bind(id || "", place, now, LOCK_LEVEL_MAX, LOCK_FIRST_MS, LOCK_AFTER).first();
  const everywhere = await db.prepare(LOCK_ALL).bind(id || "", now, GLOBAL_WINDOW_MS, day && day.fails > GLOBAL_PER_DAY ? 1 : 0, GLOBAL_LOCK_MAX_MS, GLOBAL_PER_HOUR).first();
  // A lock everywhere matters most ; else one place's.
  const lockedNow = id && everywhere ? { id, until: everywhere.locked_until, everywhere: true } : id && set ? { id, until: set.locked_until, everywhere: false } : null;
  return { ok: false, lockedNow };
};

/**
 * One more `what` from `id` (a person, or a place) within `windowMs`: true while there have been no more than `max`. Counted in one
 * statement, so a burst sent together can't slip past.
 */
export const bump = async (db, what, id, max, windowMs, now = Date.now()) => {
  const row = await db.prepare(`INSERT INTO login_tries (login_id, scope, fails, since, last_at) VALUES (?1, ?2, 1, ?3, ?3)
    ON CONFLICT (login_id, scope) DO UPDATE SET fails = CASE WHEN since <= ?3 - ?4 THEN 1 ELSE fails + 1 END, since = CASE WHEN since <= ?3 - ?4 THEN ?3 ELSE since END, last_at = ?3
    RETURNING fails`).bind(`${what}:${id}`, "count", now, windowMs).first();
  return row.fails <= max;
};
export const purgeTries = (db, now = Date.now()) => db.prepare("DELETE FROM login_tries WHERE last_at < ?1 AND (locked_until IS NULL OR locked_until < ?2)").bind(now - 2 * DAY_WINDOW_MS, now).run();
