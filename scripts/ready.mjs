// Stops a deploy while wrangler.jsonc isn't ready for bitcoinguide.app: a placeholder left in, a database id that isn't
// Cloudflare's or that another app on this computer uses, local-only settings, or mail set up wrongly. Adapted from
// My Go-To's scripts/ready.mjs. Secrets are never read here: `wrangler secret list` shows names only.
//   node scripts/ready.mjs           the files, then the secret names
//   node scripts/ready.mjs --files   the files only
import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { CAPS, senderOf } from "../worker/src/mail.js";
import { readJsonc, readJsoncText } from "../worker/test/cloudflare-host.mjs";
import { oblVideoState } from "./obl-video.mjs";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
/** Every secret the site reads (DEPLOY.md). None is needed for the pages people visit: without them the AI, BTCPay and Speed
 * features answer "not set up yet" and the BIP-110 job skips (22 Dec: Billy deployed without them). */
export const SECRETS = [];
export const OPTIONAL_SECRETS = ["ANTHROPIC_API_KEY", "BTCPAY_API_KEY", "BTCPAY_STORE_ID", "BTCPAY_WEBHOOK_SECRET", "BTCPAY_HOST", "SPEED_SECRET_KEY", "GITHUB_TOKEN"];

export const problems = ({ config, others = [], secrets = null }) => {
  const real = readJsoncText(config).env?.production || {}, vars = real.vars || {}, id = real.d1_databases?.[0]?.database_id || "", out = [];
  const from = config.split("\n").findIndex((l) => /^\s*"production": \{/.test(l));
  config.split("\n").forEach((l, i) => { if (i >= from && !/^\s*\/\//.test(l) && /REPLACE_WITH/i.test(l)) out.push(`Still to fill in, wrangler.jsonc line ${i + 1}: ${l.trim().slice(0, 140)}`); });
  if (!/REPLACE_WITH/i.test(id) && !UUID.test(id)) out.push("The database id in wrangler.jsonc isn't one Cloudflare makes.");
  if (UUID.test(id) && others.includes(id)) out.push("The database id in wrangler.jsonc belongs to another of your apps. This site needs its own.");
  if (real.d1_databases?.[0]?.binding !== "DB") out.push("The database in wrangler.jsonc must be called DB.");
  if (real.r2_buckets?.[0]?.binding !== "FILES") out.push("The R2 bucket in wrangler.jsonc must be called FILES.");
  if (vars.ENVIRONMENT !== "production") out.push("ENVIRONMENT in wrangler.jsonc must be \"production\".");
  if (vars.SITE_ORIGIN !== "https://bitcoinguide.app") out.push("SITE_ORIGIN in wrangler.jsonc must be https://bitcoinguide.app.");
  if (vars.MAIL_LOCAL) out.push("wrangler.jsonc has MAIL_LOCAL for the real site. Take it out.");
  for (const k of [...SECRETS, ...OPTIONAL_SECRETS]) if (vars[k]) out.push(`${k} is written in wrangler.jsonc. It is a secret: npx wrangler secret put ${k} --env production`);
  const mail = real.send_email?.length === 1 && real.send_email[0].name === "EMAIL" ? real.send_email[0] : null;
  if (vars.MAIL_SERVICE && vars.MAIL_SERVICE !== "cloudflare") out.push("MAIL_SERVICE in wrangler.jsonc must be \"cloudflare\", or \"\" for no mail.");
  else if (vars.MAIL_SERVICE && (!mail || String(mail.allowed_sender_addresses) !== senderOf(vars.SITE_ORIGIN))) out.push(`Mail is on, but "send_email" must have one entry, called EMAIL, sending from ${senderOf(vars.SITE_ORIGIN)} only.`);
  if (vars.MAIL_SERVICE) { const bad = Object.keys(CAPS).filter((k) => !/^[1-9]\d{0,5}$/.test(vars[k] ?? "")); if (bad.length) out.push(`Mail caps must be whole numbers in quote marks: ${bad.join(", ")}.`); }
  if (!/^[1-9]\d{0,6}$/.test(vars.LLM_DAILY_CAP ?? "")) out.push("LLM_DAILY_CAP in wrangler.jsonc must be a whole number in quote marks.");
  if (secrets) { const missing = SECRETS.filter((k) => !secrets.includes(k)); if (missing.length) out.push(`Secrets not set yet: ${missing.join(", ")}. Each: npx wrangler secret put NAME --env production`); }
  return out;
};

const main = async () => {
  const root = new URL("../", import.meta.url), config = readFileSync(new URL("wrangler.jsonc", root), "utf8"), own = readJsoncText(config).name, others = [];
  for (const dir of readdirSync(new URL("../", root), { withFileTypes: true })) {
    if (!dir.isDirectory()) continue;
    try { const c = readJsonc(new URL(`../${encodeURIComponent(dir.name)}/wrangler.jsonc`, root)); if (c.name === own) continue; for (const e of [c, ...Object.values(c.env || {})]) for (const d of e.d1_databases || []) others.push(d.database_id); } catch { /* not an app like this one */ }
  }
  const left = problems({ config, others });
  const obl = oblVideoState();
  if (obl.wanted && !obl.show) left.push(`The OBL film is switched on (SHOW_OBL_VIDEO) but ${obl.missing.join(", ")} isn't in ${obl.dir}. Copy the files in, or deploy with SHOW_OBL_VIDEO=false.`);
  if (!left.length && SECRETS.length && !process.argv.includes("--files")) { // nothing to check while no secret is required
    const r = spawnSync("npx", ["wrangler", "secret", "list", "--env", "production"], { cwd: root, encoding: "utf8" }); // names only
    if (r.status !== 0) left.push("Couldn't list the secret names. Are you signed in to Cloudflare (npx wrangler login)?");
    else left.push(...problems({ config, secrets: [...SECRETS, ...OPTIONAL_SECRETS].filter((k) => r.stdout.includes(`"${k}"`)) }));
  }
  if (left.length) { console.error(`Not ready for bitcoinguide.app yet:\n${left.map((x) => `  - ${x}`).join("\n")}`); process.exit(1); }
  console.log("Ready.");
};
if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
