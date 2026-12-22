import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { OBL_FILES, flagOn, oblVideo, oblVideoState } from "../../scripts/obl-video.mjs";
import { ORIGIN, site, worker } from "./site.mjs";

const filmDir = ({ captions = true } = {}) => {
  const dir = mkdtempSync(join(tmpdir(), "obl-film-"));
  writeFileSync(join(dir, OBL_FILES.video), "not really a video");
  writeFileSync(join(dir, OBL_FILES.poster), "not really a jpeg");
  if (captions) writeFileSync(join(dir, OBL_FILES.captions), "WEBVTT\n");
  return dir;
};
const build = (env) => {
  const plugin = oblVideo(env), out = mkdtempSync(join(tmpdir(), "obl-out-")), warnings = [];
  const define = JSON.parse(plugin.config().define.__OBL_VIDEO__);
  plugin.configResolved({ build: { outDir: out } });
  plugin.buildStart.call({ warn: (w) => warnings.push(w) });
  plugin.closeBundle();
  return { define, out, warnings, media: existsSync(join(out, "media")) ? readdirSync(join(out, "media")).sort() : [] };
};

test("the flag is on unless it says false", () => {
  for (const v of [undefined, "", "true", "1", "yes", "on"]) assert.equal(flagOn(v), true, String(v));
  for (const v of ["false", "FALSE", "0", "off", "no", " false "]) assert.equal(flagOn(v), false, v);
});

test("on, with the film there: the page is told, and the three files go into dist/media", () => {
  const b = build({ OBL_VIDEO_DIR: filmDir() });
  assert.deepEqual(b.define, { show: true, captions: true });
  assert.deepEqual(b.media, [OBL_FILES.video, OBL_FILES.poster, OBL_FILES.captions].sort());
  assert.deepEqual(b.warnings, []);
});

test("on, without captions: the film shows with no captions track", () => {
  const b = build({ OBL_VIDEO_DIR: filmDir({ captions: false }) });
  assert.deepEqual(b.define, { show: true, captions: false });
  assert.deepEqual(b.media, [OBL_FILES.video, OBL_FILES.poster].sort());
});

test("off: nothing is built in, even with the files there", () => {
  const b = build({ OBL_VIDEO_DIR: filmDir(), SHOW_OBL_VIDEO: "false" });
  assert.deepEqual(b.define, { show: false, captions: false });
  assert.deepEqual(b.media, []);
});

test("on, but the film isn't there yet: left out, with a warning, and the deploy check knows", () => {
  const empty = mkdtempSync(join(tmpdir(), "obl-none-"));
  writeFileSync(join(empty, OBL_FILES.video), ""); // an empty placeholder doesn't count
  const b = build({ OBL_VIDEO_DIR: empty });
  assert.equal(b.define.show, false);
  assert.deepEqual(b.media, []);
  assert.match(b.warnings[0], /obl-ooga-life\.mp4/);
  const s = oblVideoState({ OBL_VIDEO_DIR: empty });
  assert.equal(s.wanted && !s.show, true);
});

test("the film comes from the static assets through the Worker, which answers Range so seeking works", async () => {
  const bytes = new Uint8Array(100).map((_, i) => i);
  const s = site({ ASSETS: { fetch: async (req) => (new URL(req.url).pathname === "/media/obl-ooga-life.mp4" && !req.headers.get("range") ? new Response(bytes, { headers: { "content-type": "video/mp4" } }) : new Response("Not found", { status: 404 })) } });
  const get = (range) => worker.fetch(new Request(`${ORIGIN}/media/obl-ooga-life.mp4`, { headers: range ? { range } : {} }), s.env, s.ctx);
  const whole = await get();
  assert.equal(whole.status, 200);
  assert.equal(whole.headers.get("accept-ranges"), "bytes");
  assert.equal((await whole.arrayBuffer()).byteLength, 100);
  const part = await get("bytes=10-19");
  assert.equal(part.status, 206);
  assert.equal(part.headers.get("content-range"), "bytes 10-19/100");
  assert.deepEqual([...new Uint8Array(await part.arrayBuffer())], [10, 11, 12, 13, 14, 15, 16, 17, 18, 19]);
  assert.equal((await get("bytes=90-")).headers.get("content-range"), "bytes 90-99/100");
  assert.equal((await get("bytes=-5")).headers.get("content-range"), "bytes 95-99/100");
  assert.equal((await get("bytes=500-")).status, 416);
  const missing = await worker.fetch(new Request(`${ORIGIN}/media/obl-ooga-life.vtt`), s.env, s.ctx);
  assert.equal(missing.status, 404, "not built in: nothing there");
});
