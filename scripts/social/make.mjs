// Draws public/assets/images/share-card.png (see og.jsx).
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const root = resolve(import.meta.dirname, "../..");
const tmp = mkdtempSync(join(tmpdir(), "share-card-"));
const data = (file, type) => `data:${type};base64,${readFileSync(file).toString("base64")}`;
try {
  await build({ entryPoints: [join(root, "scripts/social/og.jsx")], outfile: join(tmp, "og.mjs"), bundle: true, format: "esm", platform: "node", jsx: "automatic", alias: { "@": join(root, "src") }, banner: { js: 'import { createRequire } from "node:module"; const require = createRequire(import.meta.url);' }, logLevel: "error" });
  const { html } = await import(pathToFileURL(join(tmp, "og.mjs")).href);
  const fonts = join(root, "node_modules/@fontsource-variable/jetbrains-mono/files");
  const font = readdirSync(fonts).find((f) => f === "jetbrains-mono-latin-wght-normal.woff2");
  writeFileSync(join(tmp, "og.html"), html({ font: data(join(fonts, font), "font/woff2"), logo: data(join(root, "public/assets/images/09f1d867a_Untitleddesign3.png"), "image/png") }));
  const out = join(root, "public/assets/images/share-card.png");
  execFileSync(process.env.CHROME || "google-chrome", ["--headless=new", "--hide-scrollbars", "--force-device-scale-factor=1", `--user-data-dir=${join(tmp, "profile")}`, "--window-size=1200,630", "--virtual-time-budget=3000", `--screenshot=${out}`, pathToFileURL(join(tmp, "og.html")).href], { stdio: "ignore" });
  console.log("Drew", out);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
