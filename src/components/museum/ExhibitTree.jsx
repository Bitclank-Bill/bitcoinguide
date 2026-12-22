import { useMemo, useState } from "react";
import { ChevronRight, ChevronsDownUp, ChevronsUpDown, ExternalLink, Search, X } from "lucide-react";

const LINK = { cite: "In the whitepaper", named: "Named by Satoshi", author: "The author" };

function Exhibit({ exhibit: e, open, onToggle }) {
  return (
    <li id={e.key} className="scroll-mt-48 md:scroll-mt-36">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="w-full flex items-baseline gap-2.5 py-2 pl-3 pr-3 text-left hover:bg-secondary/60 transition-colors duration-150"
      >
        <span aria-hidden="true" className={`shrink-0 font-mono text-xs ${open ? "text-[var(--page-accent)]" : "text-lead/50"}`}>{open ? "–" : "•"}</span>
        <span className="min-w-0 font-body text-[15px] leading-snug text-ink">
          {e.title}
          {LINK[e.link] && <span className="text-[var(--page-accent)] text-xs"> · {LINK[e.link]}</span>}
        </span>
        <span className="ml-auto shrink-0 font-mono text-[11px] text-lead/70">{e.when}</span>
      </button>
      {open && (
        <div className="pl-8 pr-3 pt-1 pb-5">
          {e.name !== e.title && <p className="font-body text-sm font-semibold text-ink leading-relaxed mb-1.5">{e.name}</p>}
          <p className="font-body text-sm text-lead leading-relaxed">{e.about}</p>
          <dl className="mt-3 space-y-1.5 font-body text-sm leading-relaxed">
            <div><dt className="inline font-semibold text-ink">What it gave: </dt><dd className="inline text-lead">{e.gave}.</dd></div>
            <div><dt className="inline font-semibold text-ink">What was still missing: </dt><dd className="inline text-lead">{e.missing}.</dd></div>
          </dl>
          <ul className="mt-3 space-y-1.5">
            {e.sources.map((s) => (
              <li key={s.href}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-baseline gap-1.5 font-body text-[13px] leading-snug text-[var(--page-accent)] hover:underline">
                  {s.label} <ExternalLink size={11} className="shrink-0 self-center" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </li>
  );
}

// The museum's entries in the Resources page's style: eras that fold open, one-line entries inside them.
export default function ExhibitTree({ eras }) {
  const [openEras, setOpenEras] = useState(() => new Set());
  const [openExhibits, setOpenExhibits] = useState(() => new Set());
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const flip = (set) => (key) => set((old) => { const next = new Set(old); if (!next.delete(key)) next.add(key); return next; });
  const toggleEra = flip(setOpenEras), toggleExhibit = flip(setOpenExhibits);
  const visible = useMemo(() => eras
    .map((era) => ({ ...era, exhibits: q ? era.exhibits.filter((e) => `${e.title} ${e.name} ${e.when} ${e.line} ${e.about}`.toLowerCase().includes(q)) : era.exhibits }))
    .filter((era) => era.exhibits.length), [eras, q]);
  const allOpen = openEras.size === eras.length;

  return (
    <div>
      <div className="mb-4 flex items-center gap-2">
        <label className="flex-1 min-w-0 flex items-center gap-2 border border-border px-3 h-10 rounded-sm focus-within:border-[var(--page-accent)]">
          <Search size={14} className="shrink-0 text-lead/60" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter the collection"
            aria-label="Filter the collection"
            className="flex-1 min-w-0 bg-transparent font-body text-base md:text-sm text-ink placeholder:text-lead/60 outline-none"
          />
          {query && <button type="button" onClick={() => setQuery("")} aria-label="Clear the filter" className="text-lead hover:text-ink"><X size={14} /></button>}
        </label>
        <button
          type="button"
          onClick={() => { setOpenExhibits(new Set()); setOpenEras(allOpen ? new Set() : new Set(eras.map((e) => e.title))); }}
          disabled={!!q}
          className="shrink-0 inline-flex items-center gap-2 h-10 px-3 border border-border rounded-sm font-mono text-[11px] tracking-widest uppercase text-lead hover:text-ink hover:border-[var(--page-accent)] disabled:opacity-40 transition-colors duration-150"
        >
          {allOpen ? <ChevronsDownUp size={14} /> : <ChevronsUpDown size={14} />}
          <span className="sr-only sm:not-sr-only">{allOpen ? "Close all" : "Open all"}</span>
        </button>
      </div>

      {visible.length === 0 && <p className="font-body text-sm text-lead py-6">Nothing matches “{query}”.</p>}

      <ul>
        {visible.map((era) => {
          const open = !!q || openEras.has(era.title);
          return (
            <li key={era.title}>
              <button
                type="button"
                onClick={() => toggleEra(era.title)}
                disabled={!!q}
                aria-expanded={open}
                className="w-full flex items-center gap-2.5 py-2.5 pr-3 text-left hover:bg-secondary/60 transition-colors duration-150"
              >
                <ChevronRight size={16} className={`shrink-0 transition-transform duration-200 motion-reduce:transition-none ${open ? "rotate-90" : ""}`} style={{ color: era.color }} />
                <span className="flex-1 min-w-0 font-body font-semibold text-base text-ink leading-snug">
                  {era.title} <span className="block sm:inline font-normal text-sm text-lead">{era.years}</span>
                </span>
                <span className="shrink-0 font-mono text-xs text-lead/60">{era.exhibits.length}</span>
              </button>
              {open && (
                <ul className="ml-[7px] pl-2 mb-3 border-l border-border">
                  {era.exhibits.map((e) => <Exhibit key={e.key} exhibit={e} open={openExhibits.has(e.key)} onToggle={() => toggleExhibit(e.key)} />)}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
