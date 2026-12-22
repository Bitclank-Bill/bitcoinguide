import { test } from "node:test";
import assert from "node:assert/strict";
import { mail, outbox, site } from "./site.mjs";

test("sign up, type the mailed code, and be signed in", async () => {
  const s = site(), v = s.visitor(), email = "ann@mail.test";
  const r = await v.call("/api/auth/register", { email, password: "orange cube literature" });
  assert.equal(r.status, 200);
  assert.equal((await v.call("/api/auth/me")).status, 401, "not signed in before the code");
  const code = mail.code(email);
  assert.match(code, /^\d{6}$/);
  assert.equal((await v.call("/api/auth/verify", { email, code: code === "000000" ? "111111" : "000000" })).code, "bad_code");
  const ok = await v.call("/api/auth/verify", { email, code });
  assert.equal(ok.status, 200);
  const me = await v.call("/api/auth/me");
  assert.equal(me.data.email, email);
  assert.equal(me.data.role, "user");
  assert.equal(me.data.salt, undefined);
  assert.equal(me.data.hash, undefined);
});

test("a code works for five tries only, and resend replaces it", async () => {
  const s = site(), v = s.visitor(), email = "bo@mail.test";
  await v.call("/api/auth/register", { email, password: "orange cube literature" });
  const first = mail.code(email);
  await v.call("/api/auth/resend", { email });
  const second = mail.code(email);
  if (first !== second) assert.equal((await v.call("/api/auth/verify", { email, code: first })).code, "bad_code", "the old code stops working");
  for (let i = 0; i < 5; i++) await v.call("/api/auth/verify", { email, code: second === "999999" ? "123456" : "999999" });
  assert.equal((await v.call("/api/auth/verify", { email, code: second })).code, "bad_code", "locked after five wrong tries");
});

test("weak passwords and bad addresses are refused", async () => {
  const v = site().visitor();
  assert.equal((await v.call("/api/auth/register", { email: "cy@mail.test", password: "12345678" })).code, "bad_password");
  assert.equal((await v.call("/api/auth/register", { email: "cy@mail.test", password: "short" })).code, "bad_password");
  assert.equal((await v.call("/api/auth/register", { email: "not-an-email", password: "orange cube literature" })).code, "bad_email");
});

test("registering a confirmed address again changes nothing and sends nothing, with the same answer", async () => {
  const s = site(), a = await s.member("dee@mail.test", "orange cube literature");
  const before = outbox.length, v = s.visitor();
  const r = await v.call("/api/auth/register", { email: a.email, password: "someone else entirely" });
  assert.equal(r.status, 200);
  assert.equal(outbox.length, before);
  assert.equal((await s.visitor().call("/api/auth/login", { email: a.email, password: "orange cube literature" })).status, 200, "old password still works");
  assert.equal((await s.visitor().call("/api/auth/login", { email: a.email, password: "someone else entirely" })).code, "bad_signin");
});

test("log in, log out, wrong password, unknown email, unconfirmed account", async () => {
  const s = site(), a = await s.member("eve@mail.test", "orange cube literature");
  const v = s.visitor();
  assert.equal((await v.call("/api/auth/login", { email: a.email, password: "wrong wrong wrong" })).code, "bad_signin");
  assert.equal((await v.call("/api/auth/login", { email: "nobody@mail.test", password: "wrong wrong wrong" })).code, "bad_signin");
  assert.equal((await v.call("/api/auth/login", { email: a.email, password: "orange cube literature" })).status, 200);
  assert.equal((await v.call("/api/auth/me")).data.email, a.email);
  await v.call("/api/auth/logout", {});
  assert.equal((await v.call("/api/auth/me")).status, 401);
  const u = s.visitor();
  await u.call("/api/auth/register", { email: "fay@mail.test", password: "orange cube literature" });
  assert.equal((await u.call("/api/auth/login", { email: "fay@mail.test", password: "orange cube literature" })).code, "not_verified");
});

test("five wrong passwords lock the account from that place", async () => {
  const s = site(), a = await s.member("gus@mail.test", "orange cube literature"), v = s.visitor();
  for (let i = 0; i < 5; i++) await v.call("/api/auth/login", { email: a.email, password: `wrong guess ${i}` });
  assert.equal((await v.call("/api/auth/login", { email: a.email, password: "orange cube literature" })).code, "bad_signin", "locked, so even the right one fails here");
});

test("forgot password mails a link; the link sets a new password once and ends other sign-ins", async () => {
  const s = site(), a = await s.member("hal@mail.test", "orange cube literature"), v = s.visitor();
  assert.equal((await v.call("/api/auth/forgot", { email: a.email })).status, 200);
  assert.equal((await v.call("/api/auth/forgot", { email: "nobody@mail.test" })).status, 200, "same answer for an unknown address");
  const token = mail.resetToken(a.email);
  assert.ok(token);
  assert.equal((await v.call("/api/auth/reset", { token, password: "a brand new passphrase" })).status, 200);
  assert.equal((await v.call("/api/auth/reset", { token, password: "another new passphrase" })).code, "bad_link", "used up");
  assert.equal((await a.call("/api/auth/me")).status, 401, "the old sign-in has ended");
  assert.equal((await s.visitor().call("/api/auth/login", { email: a.email, password: "a brand new passphrase" })).status, 200);
});

test("changes need the site's own Origin; profile edits keep to the debate fields", async () => {
  const s = site(), a = await s.member();
  assert.equal((await a.call("/api/auth/me", { debate_name: "Satoshi" }, { method: "PATCH", headers: { origin: "https://evil.example" } })).code, "bad_origin");
  const r = await a.call("/api/auth/me", { debate_name: "  Satoshi  ", role: "admin", debate_notify: false }, { method: "PATCH" });
  assert.equal(r.data.debate_name, "Satoshi");
  assert.equal(r.data.role, "user");
  assert.equal(r.data.debate_notify, false);
  assert.equal((await a.call("/api/auth/me", { debate_avatar: "https://evil.example/x.png" }, { method: "PATCH" })).code, "bad_avatar");
});

test("the session cookie is HttpOnly and SameSite=Lax", async () => {
  const s = site(), v = s.visitor();
  await v.call("/api/auth/register", { email: "ivy@mail.test", password: "orange cube literature" });
  const r = await v.call("/api/auth/verify", { email: "ivy@mail.test", code: mail.code("ivy@mail.test") });
  const cookie = r.headers.getSetCookie()[0];
  assert.match(cookie, /^bg_session=/);
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /SameSite=Lax/);
});

test("the site's own client asks softly: signed out is null, not a 401", async () => {
  const s = site(), v = s.visitor();
  const r = await v.call("/api/auth/me?soft=1");
  assert.equal(r.status, 200);
  assert.equal(r.data, null);
  const a = await s.member();
  assert.equal((await a.call("/api/auth/me?soft=1")).data.email, a.email);
});
