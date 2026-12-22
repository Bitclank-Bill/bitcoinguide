// Mail, the My Go-To way (go-to-hands/worker/src/mail.js): Cloudflare Email Sending through the EMAIL binding, from
// hello@<site> only, with daily caps so nobody can use up the month's mail by typing strangers' addresses. On this
// computer nothing is sent: MAIL_LOCAL points at scripts/mail-local.mjs, and each mail becomes a file in untracked/mail/.
// The site sends: the sign-up code, the new-password link, a debate reply notice, and a receipt to its own buyer.
import { bump, placeOf } from "./guard.js";
import { sha256Hex } from "./crypto.js";

export const SITE_NAME = "Bitcoin Guide";
export const CAPS = { MAILS_DAY: 200, MAILS_PLACE: 20 };
const capOf = (env, k) => (/^\d{1,6}$/.test(env[k] ?? "") ? Number(env[k]) : CAPS[k]);

export const hasMail = (env) => !!(env.ENVIRONMENT === "local" && env.MAIL_LOCAL) || (env.MAIL_SERVICE === "cloudflare" && !!env.EMAIL);

/** Who it is from: a mailbox somebody reads. wrangler.jsonc lets the site send from no other. */
export const senderOf = (origin) => `hello@${new URL(origin).hostname}`;

/** The same words as a page; everything escaped; only this site's own links can be tapped. */
export const asHtml = (text, origin) => {
  const esc = (s) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const line = (l) => (l.startsWith(`${origin}/`) && !/\s/.test(l) ? `<a href="${esc(l)}">${esc(l)}</a>` : esc(l));
  return `<!doctype html><html><head><meta charset="utf-8"></head><body>${text.split("\n\n").map((p) => `<p>${p.split("\n").map(line).join("<br>")}</p>`).join("")}</body></html>`;
};

/** Room for one more mail today, from this place and for the whole site. */
export const roomToMail = async (env, db, ip, now = Date.now()) => {
  if (!(await bump(db, "mail-day", await placeOf(ip), capOf(env, "MAILS_PLACE"), 86400000, now))) return false;
  if (await bump(db, "mail-day", "*", capOf(env, "MAILS_DAY"), 86400000, now)) return true;
  console.error(JSON.stringify({ app: "bg", error: "mails_full" }));
  return false;
};
/** At most `max` a day to one address, so nobody's mailbox can be filled by somebody else. */
export const roomForAddress = async (db, email, max = 6, now = Date.now()) => bump(db, "mail-to", (await sha256Hex(`mail:${email}`)).slice(0, 32), max, 86400000, now);

/** True when it was handed over. Never throws. What went wrong is logged as a code only. */
export const send = async (env, { to, subject, text }) => {
  try {
    if (env.ENVIRONMENT === "local" && env.MAIL_LOCAL) return (await fetch(env.MAIL_LOCAL, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ to, subject, text }) })).ok;
    if (!hasMail(env)) throw Object.assign(new Error(), { code: "E_NOT_SET_UP" });
    await env.EMAIL.send({ from: { email: senderOf(env.SITE_ORIGIN), name: SITE_NAME }, to, subject, text, html: asHtml(text, env.SITE_ORIGIN) });
    return true;
  } catch (x) {
    console.error(JSON.stringify({ app: "bg", error: "mail_failed", code: /^E_[A-Z_]{1,40}$/.test(x?.code) ? x.code : "unknown" }));
    return false;
  }
};

export const verifyMail = (code) => ({
  subject: `${code} is your ${SITE_NAME} code`,
  text: `Your ${SITE_NAME} verification code is ${code}.\n\nType it on the page where you made your account. It works for 30 minutes.\n\nIf you didn't sign up, you can ignore this mail.`,
});
export const resetMail = (link) => ({
  subject: `Choose a new ${SITE_NAME} password`,
  text: `Someone asked for a new password for your ${SITE_NAME} account. If that was you, open this link within an hour:\n\n${link}\n\nIf it wasn't you, ignore this mail and nothing changes.`,
});
