import React, { useState, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { VideoEssaysIcon } from "@/components/icons/sections";
import EssaySlides from "@/components/video/EssaySlide";
import ESSAYS from "@/content/essays.json";

export default function SlideshowGallery() {
  const [active, setActive] = useState(0);
  const [index, setIndex] = useState(0);
  const [mode, setMode] = useState("slideshow");
  // Reels whose file didn't load (not in R2 yet): the Reel tab shows a placeholder for them, not a broken player.
  const [missing, setMissing] = useState({});
  const sections = ESSAYS.map((s) => ({
    ...s,
    icon: `/assets/images/cubes/${s.slug}.webp`,
    reel: { video: `/media/videos/essays/${s.slug}.mp4?v=2`, image: `/assets/images/reels/${s.slug}.webp?v=2` },
  }));
  const section = sections[active];
  const reel = section.reel;

  const selectSection = (i) => {
    setActive(i);
    setIndex(0);
  };
  const goSection = (dir) => {
    setActive((a) => (a + dir + sections.length) % sections.length);
    setIndex(0);
  };
  const total = section.slides.length;
  const go = (dir) => setIndex((i) => Math.min(total - 1, Math.max(0, i + dir)));
  const onKeyDown = (e) => {
    if (e.key === "ArrowRight") go(1);
    if (e.key === "ArrowLeft") go(-1);
  };

  const touchX = useRef(null);
  const onTouchStart = (e) => {
    touchX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
    touchX.current = null;
  };

  return (
    <div className="mt-16">
      {/* Cube selector */}
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-4 md:gap-6 mb-10">
        {sections.map((s, i) => {
          const isActive = i === active;
          return (
            <button
              key={s.name}
              onClick={() => selectSection(i)}
              className="flex flex-col items-center gap-2 group"
              aria-pressed={isActive}
            >
              <div
                className="rounded-xl transition-all duration-200"
                style={
                  isActive
                    ? {
                        backgroundColor: `${s.accent}26`,
                        boxShadow: `0 0 12px ${s.accent}99`,
                      }
                    : undefined
                }
              >
                <img
                  src={s.icon}
                  alt={`${s.name} cube`}
                  className="w-12 h-12 md:w-14 md:h-14 object-contain transition-transform duration-200 group-hover:-translate-y-1 p-1"
                  style={{
                    filter: isActive
                      ? `drop-shadow(0 0 4px ${s.accent})`
                      : "drop-shadow(0 2px 3px rgba(0,0,0,0.18))",
                  }}
                />
              </div>
              <span
                className={`text-[11px] md:text-xs text-center leading-tight transition-colors ${
                  isActive ? "text-ink font-medium" : "text-lead group-hover:text-ink"
                }`}
              >
                {s.name}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active section viewer */}
      <div className="border-t border-border pt-8">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-px" style={{ backgroundColor: section.accent }} />
          <h3 className="font-heading text-xl md:text-2xl font-light text-ink">{section.name}</h3>
        </div>
        <p className="font-heading text-base text-lead italic mb-6">{section.description}</p>

        {/* Mode toggle — Slideshow / Reel */}
        <div className="flex items-center gap-2 mb-6">
          {["slideshow", "reel"].map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`px-4 py-1.5 rounded-full font-mono text-[10px] tracking-[0.2em] uppercase border transition-colors duration-200 ${
                mode === m
                  ? "border-transparent text-[#07110B] font-semibold"
                  : "border-border text-lead hover:text-ink"
              }`}
              style={mode === m ? { backgroundColor: section.accent } : undefined}
            >
              {m === "slideshow" ? "Slideshow" : "Reel"}
            </button>
          ))}
        </div>

        {mode === "slideshow" ? (
          <div className="lg:grid lg:grid-cols-[210px_1fr] lg:gap-8">
            {/* Chapters */}
            <div className="hidden lg:block">
              <p className="font-mono text-[10px] tracking-[0.15em] uppercase text-lead mb-3">Chapters</p>
              <ol className="flex flex-col gap-1.5">
                {section.slides.map((s, i) => (
                  <li key={i}>
                    <button
                      onClick={() => setIndex(i)}
                      aria-current={i === index ? "step" : undefined}
                      className={`w-full flex gap-2.5 text-left px-3 py-2 border-l-2 text-sm leading-snug transition-colors duration-200 ${
                        i === index ? "bg-secondary/60 text-ink font-medium" : "border-border text-lead hover:text-ink"
                      }`}
                      style={i === index ? { borderColor: section.accent } : undefined}
                    >
                      <span className="font-mono text-[11px] leading-[1.6] opacity-70">{String(i).padStart(2, "0")}</span>
                      {s.title || s.heading}
                    </button>
                  </li>
                ))}
              </ol>
            </div>

            {/* Slide */}
            <div
              className="es touch-pan-y"
              style={{ "--acc": section.accent }}
              role="group"
              aria-roledescription="slideshow"
              aria-label={`${section.name} slides`}
              tabIndex={0}
              onKeyDown={onKeyDown}
              onTouchStart={onTouchStart}
              onTouchEnd={onTouchEnd}
            >
              <div className="es-bar">
                <i /><i /><i />
                <span>~/essays/<b>{section.slug}</b></span>
                <span aria-live="polite">{index + 1}/{total}</span>
              </div>
              <EssaySlides essay={section} index={index} onWatch={() => setMode("reel")} />
              <div className="es-foot">
                <button onClick={() => go(-1)} disabled={index === 0} aria-label="Previous slide" className="disabled:opacity-30">
                  <ChevronLeft size={20} />
                </button>
                <div className="es-prog">
                  {section.slides.map((s, i) => (
                    <button key={i} onClick={() => setIndex(i)} data-on={i <= index ? "" : undefined} aria-label={`Slide ${i + 1}: ${s.title || s.heading}`} />
                  ))}
                </div>
                <button onClick={() => go(1)} disabled={index === total - 1} aria-label="Next slide" className="disabled:opacity-30">
                  <ChevronRight size={20} />
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="max-w-[300px] md:max-w-none mx-auto">
            {reel && !missing[reel.video] ? (
              <video
                key={reel.video}
                src={reel.video}
                poster={reel.image}
                controls
                playsInline
                onError={() => setMissing((m) => ({ ...m, [reel.video]: true }))}
                className="w-full md:w-auto md:h-[70vh] aspect-[9/16] rounded-2xl border border-border bg-black object-contain"
              />
            ) : (
              <div className="x-empty relative w-full md:w-auto md:h-[70vh] aspect-[9/16] rounded-2xl border border-border bg-[#121212] overflow-hidden flex flex-col items-center justify-center gap-4 p-6 text-center">
                {reel?.image && (
                  <img src={reel.image} alt="" aria-hidden="true" className="x-empty-poster absolute inset-0 w-full h-full object-cover opacity-20 blur-[2px]" />
                )}
                <span
                  className="x-empty-icon relative flex items-center justify-center h-14 w-14 rounded-full border"
                  style={{ borderColor: section.accent, color: section.accent }}
                >
                  <VideoEssaysIcon size={26} />
                </span>
                <p className="x-empty-title relative font-heading text-xl text-white">Reel coming soon</p>
                <p className="relative font-mono text-[10px] tracking-[0.15em] uppercase text-white/60">
                  No reel available
                </p>
                <button
                  type="button"
                  onClick={() => setMode("slideshow")}
                  className="x-empty-action relative px-4 py-1.5 rounded-full font-mono text-[10px] tracking-[0.2em] uppercase border border-white/30 text-white hover:bg-white/10 transition-colors duration-200"
                >
                  Slideshow
                </button>
              </div>
            )}
          </div>
        )}

        {/* Next Section — shared across both modes */}
        <p className="text-center font-mono text-[10px] tracking-[0.2em] uppercase text-lead/50 mt-6">
          Next Section
        </p>
        <div className="flex items-center justify-center gap-3 mt-2">
          <button
            onClick={() => goSection(-1)}
            aria-label="Previous section"
            className="flex items-center justify-center h-8 w-8 rounded-full border border-border text-lead hover:text-ink hover:border-ink/40 transition-colors duration-200"
          >
            <ChevronLeft size={16} />
          </button>
          <p className="font-mono text-[10px] tracking-[0.15em] uppercase text-lead/70">
            {active + 1} / {sections.length}
          </p>
          <button
            onClick={() => goSection(1)}
            aria-label="Next section"
            className="flex items-center justify-center h-8 w-8 rounded-full border border-border text-lead hover:text-ink hover:border-ink/40 transition-colors duration-200"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}