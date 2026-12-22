// The 12 essay reels (/media/videos/essays/<slug>.mp4) are too big for git, so they live in the site's R2 bucket.
//   node scripts/essay-videos-to-r2.mjs <folder with <slug>.mp4 files>
// Nothing is deleted. Checks that all 12 are there before sending the first.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join, resolve } from "node:path";

const root = fileURLToPath(new URL("../", import.meta.url));
const dir = process.argv[2] && resolve(process.argv[2]);
const slugs = JSON.parse(readFileSync(join(root, "src/content/essays.json"), "utf8")).map((e) => e.slug);
const missing = dir ? slugs.filter((s) => !existsSync(join(dir, `${s}.mp4`))) : slugs;
if (missing.length) { console.error(`Missing: ${missing.join(", ")}`); process.exit(1); }
for (const [i, s] of slugs.entries()) {
  const file = join(dir, `${s}.mp4`);
  const r = spawnSync(process.execPath, [join(root, "node_modules/wrangler/bin/wrangler.js"), "r2", "object", "put", `bitcoinguide-files/media/videos/essays/${s}.mp4`, "--file", file, "--content-type", "video/mp4", "--remote"], { cwd: root, stdio: "inherit" });
  if (r.status !== 0) { console.error(`Couldn't send ${s}.`); process.exit(1); }
  console.log(`${i + 1} of ${slugs.length}: ${s}, ${(statSync(file).size / 1e6).toFixed(1)} MB`);
}
console.log("ALL 12 VIDEOS SENT");
