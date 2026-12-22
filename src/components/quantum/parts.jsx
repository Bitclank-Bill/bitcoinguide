import React from "react";
import { ExternalLink } from "lucide-react";
import { SOURCES } from "@/content/quantum";

// The sources beside a fact: small named links, so a reader sees who says it before opening it.
export function Cite({ src = [] }) {
  if (!src.length) return null;
  return (
    <span className="q-cite">
      {src.map((key) => {
        const s = SOURCES[key];
        return (
          <a key={key} href={s.url} target="_blank" rel="noopener noreferrer" title={`${s.label} (${s.by})`}>
            {s.label}<span className="sr-only"> (opens in a new window)</span>
          </a>
        );
      })}
    </span>
  );
}

// A paragraph with its sources.
export function Fact({ text, src, className = "" }) {
  return (
    <div className={className}>
      <p className="font-body text-[15px] text-ink/90 leading-relaxed">{text}</p>
      <Cite src={src} />
    </div>
  );
}

// A diagram or chart: a flat pane with a title. `summary` says in words what the drawing shows.
export function Figure({ title, note, summary, children, src }) {
  return (
    <figure className="q-fig" aria-label={title}>
      {title && <figcaption className="font-mono font-semibold text-sm text-ink leading-snug">{title}</figcaption>}
      {note && <p className="font-body text-sm text-lead leading-snug mt-1">{note}</p>}
      {summary && <p className="sr-only">{summary}</p>}
      <div className="mt-4">{children}</div>
      <Cite src={src} />
    </figure>
  );
}

// The page's one colour rule, always beside words: pink can be broken or is in view, blue holds or is hidden.
export function Key({ open, safe }) {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1 mb-4 font-body text-sm text-lead">
      <li className="flex items-center gap-2"><span aria-hidden="true" className="q-dot q-open" />{open}</li>
      <li className="flex items-center gap-2"><span aria-hidden="true" className="q-dot q-safe" />{safe}</li>
    </ul>
  );
}

export function OutLink({ url, children }) {
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className="group inline-flex items-baseline gap-1.5 font-body text-[15px] text-ink hover:text-[var(--page-accent)]">
      <span className="underline decoration-border underline-offset-4 group-hover:decoration-[var(--page-accent)]">{children}</span>
      <ExternalLink size={12} aria-hidden="true" className="shrink-0 text-lead/60" />
      <span className="sr-only">(opens in a new window)</span>
    </a>
  );
}
