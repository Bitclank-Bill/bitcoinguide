// The 12 videos and 4 reading PDFs the pages play and link (/media/videos/..., /media/files/...) were never in the
// export or the asset pack: Base44 kept them at media.base44.com. This copies each one into the site's R2 bucket
// (FILES, key media/<videos|files>/<name>), where worker/src/index.js serves them. The owner runs it once, after
// making the bucket (DEPLOY.md). About 148 MB is downloaded. Nothing is deleted anywhere.
//   node scripts/media-to-r2.mjs             into the real bucket (bitcoinguide-files)
//   node scripts/media-to-r2.mjs --local     into this computer's bucket, for npm run try
//   node scripts/media-to-r2.mjs --list      the files and where they come from, nothing downloaded
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const root = fileURLToPath(new URL("../", import.meta.url));
const LEGACY = "https://media.base44.com";
const APP = "6a4d10bcc776843a6d26b955"; // the Base44 app the files were uploaded under

/** Every /media/... the pages use, read from src/ so the list can't drift. */
export const mediaPaths = () => {
  const found = new Set(), walk = (dir) => { for (const e of readdirSync(dir, { withFileTypes: true })) { const p = join(dir, e.name); if (e.isDirectory()) walk(p); else if (/\.(jsx?|tsx?)$/.test(e.name)) for (const m of readFileSync(p, "utf8").matchAll(/\/media\/(videos|files)\/[A-Za-z0-9._-]+\.(mp4|pdf)/g)) found.add(m[0]); } };
  walk(join(root, "src"));
  return [...found].sort();
};
const sourceOf = (path) => { const [, kind, name] = path.split("/").slice(1); return `${LEGACY}/${kind}/public/${APP}/${name}`; };

const main = async () => {
  const paths = mediaPaths();
  if (process.argv.includes("--list")) { for (const p of paths) console.log(`${p}  <-  ${sourceOf(p)}`); return; }
  const local = process.argv.includes("--local"), bucket = local ? "bitcoinguide-files-local" : "bitcoinguide-files";
  const dir = join(root, "untracked/media"); mkdirSync(dir, { recursive: true });
  for (const p of paths) {
    const name = p.split("/").pop(), file = join(dir, name), type = name.endsWith(".mp4") ? "video/mp4" : "application/pdf";
    if (!existsSync(file) || !statSync(file).size) {
      const res = await fetch(sourceOf(p));
      if (!res.ok) { console.error(`Couldn't get ${name} (${res.status}). Base44 may have removed it; skipped.`); continue; }
      writeFileSync(file, Buffer.from(await res.arrayBuffer()));
    }
    const r = spawnSync(process.execPath, [join(root, "node_modules/wrangler/bin/wrangler.js"), "r2", "object", "put", `${bucket}/media${p.slice(6)}`, "--file", file, "--content-type", type, local ? "--local" : "--remote"], { cwd: root, stdio: "inherit" });
    if (r.status !== 0) { console.error(`Couldn't put ${name} into ${bucket}.`); process.exit(1); }
    console.log(`${p}: ${(statSync(file).size / 1e6).toFixed(1)} MB`);
  }
  console.log(`Done. The copies stay in untracked/media/ (not committed).`);
};
if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
