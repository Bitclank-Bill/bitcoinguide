// Puts the walk-through Genesis Museum into public/genesis-museum/walk (git ignores it: 19 MB, all built files).
//   node scripts/museum-walk.mjs [folder]      copy from the genesis-standalone build (default ../genesis-standalone/dist)
//   node scripts/museum-walk.mjs --check       fail unless it is there and complete (the deploy runs this)
import { cpSync, existsSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join, resolve } from "node:path";

const to = fileURLToPath(new URL("../public/genesis-museum/walk", import.meta.url));
const complete = (dir) => existsSync(join(dir, "index.html")) && existsSync(join(dir, "source.json")) && existsSync(join(dir, "js")) && existsSync(join(dir, "media")) && readdirSync(dir, { recursive: true }).filter((f) => f.endsWith(".mp3")).length > 500;
if (!process.argv.includes("--check")) {
  const from = resolve(process.argv[2] || fileURLToPath(new URL("../../genesis-standalone/dist", import.meta.url)));
  if (!complete(from)) { console.error(`${from} isn't a complete museum build. Its README says how to build it.`); process.exit(1); }
  rmSync(to, { recursive: true, force: true });
  cpSync(from, to, { recursive: true });
}
if (!complete(to)) { console.error("The Genesis Museum walk-through is missing from public/genesis-museum/walk. Run: node scripts/museum-walk.mjs"); process.exit(1); }
console.log(`Genesis Museum walk-through in place: ${readFileSync(join(to, "source.json"), "utf8").trim()}`);
