import React from "react";

// The Ooga Booga Land film. Built in only when SHOW_OBL_VIDEO is on and the files are there (scripts/obl-video.mjs);
// otherwise this renders nothing and nothing is fetched. preload="none": only the poster loads until play.
/* global __OBL_VIDEO__ */
const OBL = typeof __OBL_VIDEO__ !== "undefined" ? __OBL_VIDEO__ : { show: false, captions: false };

export default function OblFilm() {
  if (!OBL.show) return null;
  return (
    <section className="x-film mt-10 mb-12" aria-label="Ooga Booga Land film">
      <video
        controls
        playsInline
        preload="none"
        poster="/media/obl-ooga-life-poster.jpg"
        className="w-full rounded-2xl border border-border bg-black"
      >
        <source src="/media/obl-ooga-life.mp4" type="video/mp4" />
        {OBL.captions && <track kind="captions" src="/media/obl-ooga-life.vtt" srcLang="en" label="English" />}
      </video>
    </section>
  );
}
