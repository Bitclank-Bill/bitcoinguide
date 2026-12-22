// Makes the 15 guide PDFs into public/guides/ before `vite build`, from pdf-guides/ (the old Base44 functions, which made
// each file once and uploaded it; the site only ever linked the uploaded file). Nothing here is per-person, so the
// Worker serves them as static files. Images come from public/; nothing is fetched from the network.
//   node scripts/build-pdfs.mjs
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { extname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const out = join(root, "public/guides");
const TYPES = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg" };

/** Runs every generator; returns [{ name, bytes, pages }]. */
export const buildPdfs = async ({ dir = out, quiet = false } = {}) => {
  mkdirSync(dir, { recursive: true });
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    const u = String(url);
    if (!u.startsWith("/assets/")) throw new Error(`build-pdfs: not fetching ${u}`);
    const file = join(root, "public", decodeURIComponent(u));
    return new Response(readFileSync(file), { headers: { "content-type": TYPES[extname(file).toLowerCase()] || "application/octet-stream" } });
  };
  const made = [];
  try {
    for (const f of readdirSync(join(root, "pdf-guides")).filter((f) => f.startsWith("generate")).sort()) {
      const { default: generate } = await import(pathToFileURL(join(root, "pdf-guides", f)).href);
      let saved = null;
      const site = { save: async ({ file }) => { saved = { name: file.name, bytes: new Uint8Array(await file.arrayBuffer()) }; return { file_url: `/guides/${file.name}` }; } };
      const res = await generate({ site });
      const body = await res.json();
      if (!res.ok || !saved) throw new Error(`${f}: ${body.error || "no file made"}`);
      writeFileSync(join(dir, saved.name), saved.bytes);
      made.push({ name: saved.name, bytes: saved.bytes.length, pages: body.pages });
      if (!quiet) console.log(`guides/${saved.name}  ${body.pages} pages  ${saved.bytes.length} bytes`);
    }
  } finally { globalThis.fetch = realFetch; }
  return made;
};

if (process.argv[1] === fileURLToPath(import.meta.url)) await buildPdfs();
