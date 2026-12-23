import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const read = (p) => readFileSync(new URL(`../../${p}`, import.meta.url), "utf8");
const rules = {};
for (const line of read("public/_headers").split("\n")) {
  if (/^\//.test(line)) rules[line] = {};
  else if (/^\s+[\w-]+:/.test(line)) { const [, k, v] = /^\s+([\w-]+):\s*(.+)$/.exec(line); Object.values(rules).at(-1)[k.toLowerCase()] = v; }
}
const csp = (path) => Object.fromEntries(rules[path]["content-security-policy"].split(";").map((d) => { const [k, ...v] = d.trim().split(/\s+/); return [k, v]; }));

test("headers: no other site can frame any part of this one", () => {
  for (const path of Object.keys(rules)) assert.deepEqual(csp(path)["frame-ancestors"], ["'self'"], path);
  assert.equal(rules["/*"]["x-frame-options"], "SAMEORIGIN");
});

test("headers: the small script in index.html is allowed by its own fingerprint, and no other inline script is", () => {
  const inline = [...read("index.html").matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => `'sha256-${createHash("sha256").update(m[1]).digest("base64")}'`);
  const allowed = csp("/*")["script-src"];
  assert.deepEqual(allowed.filter((s) => s.startsWith("'sha256-")), inline);
  assert.ok(!allowed.includes("'unsafe-inline'") && !allowed.includes("'unsafe-eval'"));
});

test("headers: every place the pages talk to is allowed", () => {
  const { origin } = new URL(/const FEED = "([^"]+)"/.exec(read("src/lib/blocks.js"))[1].replace("wss:", "https:"));
  assert.ok(csp("/*")["connect-src"].includes(origin.replace("https:", "wss:")));
  assert.ok(csp("/*")["connect-src"].includes("https://api.coinbase.com"));
  assert.ok(csp("/genesis-museum/walk/*")["media-src"].includes("blob:"));
});
