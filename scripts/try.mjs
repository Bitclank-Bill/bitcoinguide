// `npm run try`: the site on http://localhost:8797 with its own local database and R2 (in .wrangler/), and the mail
// catcher (mail-local.mjs), so sign-up codes and new-password links become files in untracked/mail/. Ctrl and C stops it.
// It builds first (npm run build) and applies the migrations to the local database.
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { catchMail } from "./mail-local.mjs";
const root = fileURLToPath(new URL("../", import.meta.url));
const wrangler = join(root, "node_modules/wrangler/bin/wrangler.js");
const step = (args, cmd = process.execPath) => { const r = spawnSync(cmd, args, { cwd: root, stdio: "inherit" }); if (r.status !== 0) process.exit(r.status || 1); };
if (!process.argv.includes("--no-build")) step(["run", "build"], "npm");
step([wrangler, "d1", "migrations", "apply", "DB", "--local"]);
const mail = await catchMail(join(root, "untracked/mail"), { say: (line) => console.log(line) });
console.log("Mail isn't sent from here. Each one is a file in untracked/mail/, and its name is shown below.");
const app = spawn(process.execPath, [wrangler, "dev", "--port", "8797", "--test-scheduled"], { cwd: root, stdio: "inherit" });
for (const s of ["SIGINT", "SIGTERM"]) process.on(s, () => app.kill(s));
app.on("exit", (code) => { mail.close(); process.exit(code ?? 0); });
