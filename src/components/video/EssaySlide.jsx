import React from "react";
import { ArrowDown, ArrowUp, Check, Square, X } from "lucide-react";
import "./essay-slide.css";

const ICONS = { yes: Check, no: X, up: ArrowUp, down: ArrowDown, dot: Square };
const cube = (slug) => `/assets/images/cubes/${slug}.webp`;

/** The essays mark their key phrase with <m>…</m>, the same as in the videos. */
function Marked({ children }) {
  return children.split(/(<m>.*?<\/m>)/).map((part, i) =>
    part.startsWith("<m>") ? <mark key={i}>{part.slice(3, -4)}</mark> : part
  );
}

function Heading({ children }) {
  return <h4 className="es-h"><span aria-hidden="true">&gt; </span>{children}</h4>;
}

function Words({ essay, slide, chapter, onWatch }) {
  if (slide.type === "cover")
    return (
      <>
        <Heading>{slide.title}</Heading>
        <p className="es-sub">{slide.sub}</p>
        <p className="es-hook"><Marked>{slide.hook}</Marked></p>
      </>
    );
  if (slide.type === "end")
    return (
      <>
        <Heading>{slide.heading}</Heading>
        {slide.line && <p className="es-line">{slide.line}</p>}
        <div className="es-actions">
          <a href={essay.essay} target="_blank" rel="noopener noreferrer">Read the full essay</a>
          <button type="button" onClick={onWatch}>Watch the reel</button>
        </div>
      </>
    );
  return (
    <>
      <p className="es-eyebrow"><b>{String(chapter).padStart(2, "0")} //</b> {slide.eyebrow}</p>
      <Heading>{slide.heading}</Heading>
      {slide.lead && <p className="es-lead">{slide.lead}</p>}
      {slide.body && <p className="es-line"><Marked>{slide.body}</Marked></p>}
      {slide.lines?.map((l) => <p key={l} className="es-line"><Marked>{l}</Marked></p>)}
      {slide.rows && (
        <ul className="es-rows" data-count={slide.rows.length}>
          {slide.rows.map((r) => {
            const Icon = ICONS[r.icon];
            return (
              <li key={r.k} data-icon={r.icon}>
                <Icon aria-hidden="true" />
                <div><b>{r.k}</b><span>{r.v}</span></div>
              </li>
            );
          })}
        </ul>
      )}
      {slide.foot && <p className="es-line"><Marked>{slide.foot}</Marked></p>}
      {slide.quote && <blockquote className="es-quote">“<Marked>{slide.quote}</Marked>”</blockquote>}
    </>
  );
}

/**
 * An essay's slides, as text in the look of the videos: wide on a computer, tall on a phone. They all stay on the page, one
 * on top of another, and only the current one shows. Swapping a single slide made Safari drop the box to nothing for a
 * moment, so the page got shorter and jumped up at every press; stacked, the box also keeps one height.
 */
export default function EssaySlides({ essay, index, onWatch }) {
  return (
    <div className="es-stage">
      {essay.slides.map((slide, i) => (
        <div className="es-body" data-type={slide.type} data-show={i === index ? "" : undefined} key={i}>
          <div className="es-words">
            <Words essay={essay} slide={slide} chapter={i} onWatch={onWatch} />
          </div>
          <img className="es-cube" src={cube(slide.cube || essay.slug)} alt="" width="500" height="500" />
        </div>
      ))}
    </div>
  );
}
