// The Ooga Booga Land film on the Ooga Booga Land page, behind a build flag.
//   SHOW_OBL_VIDEO   on unless "false" (or 0/off/no). Billy cleared the song for the site, so on is the default.
//   OBL_VIDEO_DIR    where the files are, default obl-video/ (they come from the OBL film handoff, web/ folder).
// When on and the film is there, the files are copied to dist/media/ and served as the Worker's static assets (which
// answer Range requests, so seeking works). When off, or the film isn't there yet, nothing about it is built: the
// page has no video section, makes no request, and dist/ has none of the files.
import { copyFileSync, existsSync, mkdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

export const OBL_FILES = { video: "obl-ooga-life.mp4", poster: "obl-ooga-life-poster.jpg", captions: "obl-ooga-life.vtt" };
const root = fileURLToPath(new URL("../", import.meta.url));
const there = (dir, name) => existsSync(join(dir, name)) && statSync(join(dir, name)).size > 0;

export const flagOn = (value) => !/^(false|0|off|no)$/i.test(String(value ?? "true").trim());

/** What the build will do: { wanted, show, captions, dir, missing }. */
export const oblVideoState = (env = process.env) => {
  const dir = env.OBL_VIDEO_DIR || join(root, "obl-video");
  const wanted = flagOn(env.SHOW_OBL_VIDEO);
  const missing = [OBL_FILES.video, OBL_FILES.poster].filter((f) => !there(dir, f));
  const show = wanted && !missing.length;
  return { wanted, show, captions: show && there(dir, OBL_FILES.captions), dir, missing };
};

/** Vite plugin: tells the page (__OBL_VIDEO__) and copies the files into the build when shown. */
export const oblVideo = (env = process.env) => {
  const state = oblVideoState(env);
  let outDir = "dist";
  return {
    name: "obl-video",
    config: () => ({ define: { __OBL_VIDEO__: JSON.stringify({ show: state.show, captions: state.captions }) } }),
    configResolved: (c) => { outDir = c.build.outDir; },
    buildStart() { if (state.wanted && !state.show) this.warn(`SHOW_OBL_VIDEO is on, but ${state.missing.join(", ")} isn't in ${state.dir}: the film is left out of this build.`); },
    closeBundle() {
      if (!state.show) return;
      const to = join(outDir, "media"); mkdirSync(to, { recursive: true });
      for (const f of Object.values(OBL_FILES)) if (there(state.dir, f)) copyFileSync(join(state.dir, f), join(to, f));
    },
  };
};
