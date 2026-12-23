// The browser smoke test: the built site under `wrangler dev` with a fresh local D1 and R2 (in a temporary folder, so
// nothing of yours is touched), the mail catcher, and Playwright. Every page must load without a console error; then
// a new account is made through the Register page with the mailed code, signed out and in again through Login; and a
// PDF guide is downloaded. Screenshots of the main pages go to SHOTS (default untracked/shots/).
// Run it with `npm run test:browser` (that holds the shared browser lock). It builds first unless --no-build.
//   PLAYWRIGHT=/path/to/node_modules/playwright  where Playwright is (it isn't a dependency of the site)
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { catchMail } from "../scripts/mail-local.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const PORT = 8797, ORIGIN = `http://localhost:${PORT}`;
const SHOTS = process.env.SHOTS || join(root, "untracked/shots");
const { chromium } = await import(join(process.env.PLAYWRIGHT || "/home/bitclankbill/.clank/jobs/261114-1953-6197/workspace/node_modules/playwright", "index.mjs"));
const wrangler = join(root, "node_modules/wrangler/bin/wrangler.js");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Every route in src/App.jsx, and a made-up one for the not-found page.
const PAGES = [
  ["/", "landing"], ["/literature", "literature"], ["/gradually-then-suddenly-summary", "gradually-then-suddenly"], ["/resources", "resources"],
["/social-card", "social-card"], ["/dice-passphrase", "dice-passphrase"], ["/dice-entropy", "dice-entropy"], ["/passphrase", "passphrase"],
  ["/video-essays", "video-essays"], ["/labs", "labs"], ["/quantum", "quantum"], ["/oogabooga-land", "oogabooga-land"], ["/ooga-chat", "ooga-chat"], ["/genesis-museum", "genesis-museum"], ["/login", "login"], ["/register", "register"],
  ["/forgot-password", "forgot-password"], ["/reset-password?token=nothing", "reset-password"], ["/no-such-page", "not-found"],
];

/**
 * What doesn't count as the site's own error: the videos and reading PDFs are only in the live site's
 * R2 bucket, so here /media/ answers 404; and outside sites (YouTube, X, fonts) may be slow or refuse
 * a headless browser. Everything else fails the run.
 */
const forgiven = (text, url = "") => /\/media\/(videos|files)\//.test(url) || (url && !url.startsWith(ORIGIN));

const persist = mkdtempSync(join(tmpdir(), "bg-browser-"));
const mailDir = join(persist, "mail");
const failures = [], notes = [], forgivenCount = new Map(), forgivenWhat = new Set();
let app, mail, browser;
const stop = async () => {
  await browser?.close().catch(() => {});
  if (app && app.exitCode === null) { app.kill("SIGTERM"); await Promise.race([new Promise((r) => app.once("exit", r)), sleep(5000)]); if (app.exitCode === null) app.kill("SIGKILL"); }
  mail?.close();
  rmSync(persist, { recursive: true, force: true });
};

try {
  if (!process.argv.includes("--no-build")) { const b = spawnSync("npm", ["run", "build"], { cwd: root, stdio: "inherit" }); if (b.status) throw new Error("the build failed"); }
  const m = spawnSync(process.execPath, [wrangler, "d1", "migrations", "apply", "DB", "--local", "--persist-to", persist], { cwd: root, encoding: "utf8" });
  if (m.status) throw new Error(`migrations: ${m.stderr || m.stdout}`);
  mail = await catchMail(mailDir);
  let log = "";
  app = spawn(process.execPath, [wrangler, "dev", "--port", String(PORT), "--ip", "127.0.0.1", "--persist-to", persist, "--show-interactive-dev-session=false"], { cwd: root, stdio: ["ignore", "pipe", "pipe"] });
  app.stdout.on("data", (d) => { log += d; }); app.stderr.on("data", (d) => { log += d; });
  for (let i = 0; ; i++) {
    try { if ((await fetch(`${ORIGIN}/api/health`)).ok) break; } catch { /* not yet */ }
    if (i > 120 || app.exitCode !== null) throw new Error(`wrangler dev didn't start:\n${log.slice(-2000)}`);
    await sleep(500);
  }

  browser = await chromium.launch({ headless: true, args: ["--use-angle=gl", "--ignore-gpu-blocklist"] }) /* the museum is 3D: drawn by the processor it takes minutes to open */;
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  mkdirSync(SHOTS, { recursive: true });
  const watch = (page, where) => {
    page.on("console", (msg) => { if (msg.type() !== "error") return; if (forgiven(msg.text(), msg.location()?.url)) { forgivenCount.set(where, (forgivenCount.get(where) || 0) + 1); forgivenWhat.add(`${msg.text().slice(0, 80)} ${msg.location()?.url || ""}`); } else failures.push(`${where}: console: ${msg.text().slice(0, 300)}`); });
    page.on("pageerror", (e) => failures.push(`${where}: page error: ${String(e.message || e).slice(0, 300)}`));
    page.on("response", (r) => { if (r.status() >= 400 && r.url().startsWith(ORIGIN) && !forgiven("", r.url())) failures.push(`${where}: ${r.status()} ${r.url()}`); });
  };

  // 1. Every page.
  for (const [path, name] of PAGES) {
    const page = await context.newPage(); watch(page, path);
    const res = await page.goto(ORIGIN + path, { waitUntil: "load", timeout: 30000 });
    if (!res || res.status() >= 400) failures.push(`${path}: HTTP ${res?.status()}`);
    await page.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => notes.push(`${path}: still loading something after 8 s (outside media)`));
    const text = (await page.locator("body").innerText()).trim();
    if (text.length < 20) failures.push(`${path}: the page is empty`);
    await page.waitForTimeout(1500); // the pages fade in
    await page.screenshot({ path: join(SHOTS, `${name}.png`), fullPage: false });
    await page.close();
  }

  // The security headers are on, and a page is there before the sign-in check answers (here it never does).
  {
    const h = (await fetch(`${ORIGIN}/dice-entropy`)).headers;
    for (const [k, want] of [["content-security-policy", /frame-ancestors 'self'/], ["x-frame-options", /SAMEORIGIN/], ["x-content-type-options", /nosniff/], ["referrer-policy", /./], ["permissions-policy", /camera/], ["strict-transport-security", /max-age/]])
      if (!want.test(h.get(k) || "")) failures.push(`headers: ${k} is "${h.get(k)}"`);
    const page = await context.newPage();
    await page.route("**/api/auth/me", () => {});
    await page.goto(`${ORIGIN}/dice-entropy`);
    await page.getByRole("heading", { level: 1 }).waitFor({ timeout: 5000 }).catch(() => failures.push("dice-entropy: nothing shows until the sign-in check answers"));
    await page.close();
  }

  // The dice page and the passphrase page on a phone: nothing scrolls sideways.
  {
    const phone = await browser.newContext({ viewport: { width: 375, height: 800 } }), page = await phone.newPage(); watch(page, "phone");
    for (const p of ["/dice-entropy", "/passphrase", "/resources"]) {
      await page.goto(ORIGIN + p); await page.getByRole("heading", { level: 1 }).waitFor({ timeout: 10000 });
      const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (wide > 0) failures.push(`${p}: scrolls sideways by ${wide}px at 375px`);
    }
    await phone.close();
  }

  // The museum walk draws, with the site's headers on.
  if (existsSync(join(root, "dist/genesis-museum/walk/index.html"))) {
    const page = await context.newPage(); watch(page, "museum-walk");
    await page.goto(`${ORIGIN}/genesis-museum/walk/`, { waitUntil: "commit" });
    await page.getByText("Opening the doors").waitFor({ timeout: 60000 }).catch(() => {});
    await page.getByText("Opening the doors").waitFor({ state: "hidden", timeout: 240000 }).catch(() => failures.push("museum-walk: the doors never opened"));
    await page.waitForTimeout(3000);
    if (!(await page.locator("#scene").isVisible())) failures.push("museum-walk: no scene");
    await page.screenshot({ path: join(SHOTS, "museum-walk.png"), timeout: 90000 });
    await page.close();
  } else notes.push("museum-walk: not in this build");

  // Removed pages (the AI FAQ, This Week in Bitcoin): their old addresses go home with a 301.
  for (const gone of ["/faq", "/this-week"]) {
    const r = await fetch(`${ORIGIN}${gone}`, { redirect: "manual" });
    if (r.status !== 301 || new URL(r.headers.get("location") || "", ORIGIN).pathname !== "/") failures.push(`${gone}: expected a 301 to /, got ${r.status} ${r.headers.get("location")}`);
  }

  // The six main tabs, in order, on the home page (two of them with links to what is inside) and in the menu, which ends
  // with the museum.
  {
    const TABS = ["/literature", "/resources", "/labs", "/dice-passphrase", "/video-essays", "/quantum"];
    const INSIDE = { "/labs": ["/genesis-museum", "/oogabooga-land", "/ooga-chat", "/labs#entropylab"], "/dice-passphrase": ["/dice-entropy", "/passphrase"] };
    const page = await context.newPage(); watch(page, "tabs");
    await page.goto(`${ORIGIN}/`);
    await page.locator("section .grid a").nth(5).waitFor({ timeout: 10000 }).catch(() => {});
    const landing = await page.locator("section .grid a").evaluateAll((as) => as.map((a) => a.getAttribute("href")));
    if (JSON.stringify(landing) !== JSON.stringify(TABS.flatMap((t) => [t, ...(INSIDE[t] || [])]))) failures.push(`landing tabs: ${JSON.stringify(landing)}`);
    await page.goto(`${ORIGIN}/literature`);
    await page.getByRole("button", { name: /navigate/i }).click();
    const menu = await page.locator("[role=menu] a").evaluateAll((as) => as.map((a) => a.getAttribute("href")));
    if (JSON.stringify(menu) !== JSON.stringify([...TABS, "/genesis-museum"])) failures.push(`menu tabs: ${JSON.stringify(menu)}`);
    await page.goto(`${ORIGIN}/dice-passphrase`);
    for (const t of ["/dice-entropy", "/passphrase"]) if (!(await page.locator(`a[href="${t}"]`).count())) failures.push(`dice-passphrase: no link to ${t}`);
    await page.close();
  }

  // The Quantum page: folds open by button and by #hash (a building block opens the section around it), its sources are
  // links to outside sites in a new window, and nothing scrolls sideways on a phone with every section open.
  {
    const phone = await browser.newContext({ viewport: { width: 375, height: 800 } });
    const page = await phone.newPage(); watch(page, "quantum");
    await page.goto(`${ORIGIN}/quantum#shrincs`);
    await page.locator("#shrincs").waitFor({ timeout: 10000 }).catch(() => failures.push("quantum: #shrincs didn't open its section"));
    await page.goto(`${ORIGIN}/quantum#hashstone-path`);
    await page.locator("#hashstone-path").waitFor({ timeout: 10000 }).catch(() => failures.push("quantum: #hashstone-path didn't open Hashstone in depth"));
    const fold = page.locator("#exposed-coins button");
    if ((await fold.getAttribute("aria-expanded")) !== "false") failures.push("quantum: a section was open that nobody opened");
    await fold.focus(); await page.keyboard.press("Enter");
    if ((await fold.getAttribute("aria-expanded")) !== "true") failures.push("quantum: a section didn't open from the keyboard");
    await page.getByRole("button", { name: "Open all" }).click();
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (wide > 0) failures.push(`quantum: scrolls sideways by ${wide}px at 375px`);
    const loose = await page.locator('.q-page a[href^="http"]').evaluateAll((as) => as.filter((a) => a.target !== "_blank" || !a.rel.includes("noopener")).length);
    if (loose) failures.push(`quantum: ${loose} outside link(s) don't open safely in a new window`);
    await phone.close();
  }

  // The Labs page: EntropyLab opens its own site in a new window; Ooga Booga Land is a page here. The home page has
  // a Labs tile and nothing beside its title.
  {
    const page = await context.newPage(); watch(page, "labs");
    await page.goto(`${ORIGIN}/labs`);
    await page.locator('a[href="/oogabooga-land"]').first().waitFor({ timeout: 10000 }).catch(() => {});
    const el = page.locator('a[href="https://entropylab.online/"]');
    if ((await el.count()) !== 1 || (await el.getAttribute("target")) !== "_blank") failures.push("labs: no EntropyLab link opening a new window");
    if (!(await page.locator('a[href="/oogabooga-land"]').count())) failures.push("labs: no way into Ooga Booga Land");
    await page.goto(`${ORIGIN}/`);
    if ((await page.locator('a[href="/labs"]').count()) < 1 || (await page.locator('h1 a').count())) failures.push("landing: expected a Labs tile, and nothing beside the title");
    await page.close();
  }

  // The OBL film: built in or not (scripts/obl-video.mjs), the page must match the build. In: the video with its
  // poster, nothing loaded but the poster, and seeking (Range) works. Out: no section and no request.
  {
    const built = existsSync(join(root, "dist/media/obl-ooga-life.mp4"));
    const page = await context.newPage(); watch(page, "obl-film");
    const asked = []; page.on("request", (r) => { if (r.url().includes("/media/obl-ooga-life")) asked.push(new URL(r.url()).pathname); });
    await page.goto(`${ORIGIN}/oogabooga-land`); await page.waitForLoadState("networkidle").catch(() => {});
    await page.locator("h1, h2").first().waitFor({ timeout: 10000 }).catch(() => {});
    const videos = await page.locator('video source[src="/media/obl-ooga-life.mp4"]').count();
    const csp = (await page.request.get(`${ORIGIN}/oogabooga-land`)).headers()["content-security-policy"] || "";
    if (!/media-src 'self'/.test(csp)) failures.push(`obl-film: the page's CSP doesn't keep media to this site (${csp})`);
    if (built) {
      if (videos !== 1) failures.push(`obl-film: built in, but the page shows ${videos} video(s)`);
      if (!(await page.locator('video[poster="/media/obl-ooga-life-poster.jpg"]').count())) failures.push("obl-film: no poster");
      if ((await page.locator("video").first().getAttribute("preload")) !== "none") failures.push("obl-film: preload isn't none");
      if (asked.some((p) => p.endsWith(".mp4"))) failures.push("obl-film: the film loaded before play");
      const r = await fetch(`${ORIGIN}/media/obl-ooga-life.mp4`, { headers: { range: "bytes=0-3" } });
      if (r.status !== 206 || (await r.arrayBuffer()).byteLength !== 4) failures.push(`obl-film: a Range request answered ${r.status}, so seeking won't work`);
      notes.push("obl-film: built in and checked");
    } else {
      if (videos || asked.length) failures.push(`obl-film: left out of the build, but the page has ${videos} video(s) and ${asked.length} request(s)`);
      notes.push("obl-film: left out of this build, checked that nothing of it shows or loads");
    }
    await page.close();
  }

  // 2. Register with the mailed code, sign out, sign in.
  const email = `smoke-${Date.now()}@mail.test`, password = "a long smoke test passphrase";
  const page = await context.newPage(); watch(page, "account");
  await page.goto(`${ORIGIN}/register`);
  await page.fill("#email", email); await page.fill("#password", password); await page.fill("#confirm", password);
  await page.click("button[type=submit]");
  let code = null;
  for (let i = 0; i < 40 && !code; i++) { await sleep(250); for (const f of readdirSync(mailDir)) { const t = readFileSync(join(mailDir, f), "utf8"); if (t.includes(`To: ${email}`)) code = /code is (\d{6})/.exec(t)?.[1] || null; } }
  if (!code) throw new Error("no code was mailed on sign-up");
  await page.locator("input[autocomplete=one-time-code], [data-input-otp] , input").first().waitFor();
  await page.keyboard.type(code);
  await page.getByRole("button", { name: /verify/i }).click();
  await page.waitForURL(`${ORIGIN}/`, { timeout: 15000 });
  const me = await page.evaluate(async () => (await fetch("/api/auth/me")).json());
  if (me.email !== email) failures.push(`account: not signed in after the code (${JSON.stringify(me).slice(0, 120)})`);
  await page.evaluate(async () => fetch("/api/auth/logout", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" }));
  await page.goto(`${ORIGIN}/login`);
  await page.fill("#email", email); await page.fill("#password", password);
  await page.click("button[type=submit]");
  await page.waitForURL(`${ORIGIN}/`, { timeout: 15000 });
  const again = await page.evaluate(async () => (await fetch("/api/auth/me")).json());
  if (again.email !== email) failures.push("account: Login didn't sign in");
  await page.waitForTimeout(1500);
  await page.screenshot({ path: join(SHOTS, "signed-in.png") });

  // 3. A PDF guide, from its link on the Literature page.
  await page.goto(`${ORIGIN}/literature`);
  // In a browser that can show PDFs it opens on the page; in one that can't (this headless one, phones) in a tab of its own.
  const [tab] = await Promise.all([page.context().waitForEvent("page", { timeout: 20000 }).catch(() => null), page.locator("#evolution-of-money button", { hasText: "View" }).click()]);
  const opened = tab || (await page.locator('iframe[src="/guides/Understanding_Money.pdf"]').count());
  if (tab) await tab.close();
  if (!page.url().endsWith("/literature") || !opened) failures.push(`pdf: View on an essay didn't open the PDF (now at ${page.url()})`);
  const bytes = Buffer.from(await (await page.request.get(`${ORIGIN}/guides/Understanding_Money.pdf`)).body());
  if (bytes.subarray(0, 5).toString() !== "%PDF-" || bytes.length < 5000) failures.push(`pdf: /guides/Understanding_Money.pdf isn't a PDF (${bytes.length} bytes)`);
  else notes.push(`pdf: Understanding_Money.pdf downloaded, ${bytes.length} bytes`);
  await page.close();
} catch (e) {
  failures.push(`stopped: ${e.message}`);
} finally {
  await stop();
}
for (const [where, n] of forgivenCount) notes.push(`${where}: ${n} console error(s) from R2 media not copied yet or outside sites, not counted`);
for (const n of notes) console.log(`note  ${n}`);
for (const w of forgivenWhat) console.log(`      not counted: ${w}`);
if (failures.length) { console.error(`\n${failures.length} problem(s):\n${failures.map((f) => `  - ${f}`).join("\n")}`); process.exit(1); }
console.log(`\nBrowser smoke test passed: ${PAGES.length} pages, sign-up, sign-in, PDF. Screenshots in ${SHOTS}`);
