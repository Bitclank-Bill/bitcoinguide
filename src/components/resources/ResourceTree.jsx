import React, { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { ChevronRight, ChevronsDownUp, ChevronsUpDown, ExternalLink, Search, X } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";
import ReadingListLink from "@/components/resources/ReadingListLink";

export const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// Which heading each section sits under. A section missing here still shows, under "More".
const GROUPS = [
  { label: "Learn", color: "#009DFF", titles: ["Introduction", "Guides & Tools", "Books & Literature", "Bitcoin Mining Videos", "Podcasts & Substacks", "Bitcoin X Accounts"] },
  { label: "Buy & Spend", color: "#FF8C00", titles: ["Where to Buy Bitcoin", "Spend & Earn Bitcoin"] },
  { label: "Store", color: "#16A34A", titles: ["Cold Storage & Hardware Wallets", "Hot Wallets (App Wallets)", "Desktop Wallet Software", "Seed Backup", "Build Your Own Air-Gapped Wallet", "Yeti 2.0 — Full 3-of-7 Multisig Setup", "Cold Storage with Inheritance"] },
  { label: "Run & Track", color: "#8B5CF6", titles: ["Nodes", "Lightning Payment Infrastructure", "Bitcoin Services", "Charts & Data"] },
];
// Always the last heading on the page, below "More".
const LAST = { label: "Catalogue", color: "#22C55E", titles: ["Built by Bitclank Bill"] };

const grouped = (sections) => {
  const placed = new Set([...GROUPS, LAST].flatMap((g) => g.titles));
  const more = sections.filter((s) => !placed.has(s.title));
  const fill = (g) => ({ ...g, sections: g.titles.map((t) => sections.find((s) => s.title === t)).filter(Boolean) });
  return [
    ...GROUPS.map(fill),
    ...(more.length ? [{ label: "More", color: "#EC4899", sections: more }] : []),
    fill(LAST),
  ];
};

function linkType(url) {
  if (!url) return null;
  const u = url.toLowerCase();
  if (u.includes("youtube.com") || u.includes("youtu.be")) return "Video";
  if (u.includes("://x.com") || u.includes("twitter.com")) return "X";
  if (u.endsWith(".pdf") || u.includes("bitcoin-whitepaper")) return "PDF";
  if (u.includes("apps.apple.com") || u.includes("play.google.com")) return "App";
  if (u.includes("podcast")) return "Podcast";
  return null;
}

function Item({ link, open, onToggle, noLink }) {
  const { theme } = useTheme();
  const id = slugify(link.title), type = linkType(link.url);
  const [name, ...rest] = link.title.split(" — ");
  const thumbnail = link.thumbnailDark && theme === "dark" ? link.thumbnailDark : link.thumbnail;

  return (
    <li id={id} className="scroll-mt-48 md:scroll-mt-36">
      <div className="flex items-stretch group/item">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          className="flex-1 min-w-0 flex items-baseline gap-2.5 py-2 pl-3 pr-2 text-left hover:bg-secondary/60 transition-colors duration-150"
        >
          <span aria-hidden="true" className={`shrink-0 font-mono text-xs ${open ? "text-[var(--page-accent)]" : "text-lead/50"}`}>{open ? "–" : "•"}</span>
          <span className="min-w-0 font-body text-[15px] leading-snug text-ink">
            {name}
            {rest.length > 0 && <span className="text-lead text-sm"> · {rest.join(" — ")}</span>}
          </span>
          {type && <span className="ml-auto shrink-0 font-mono text-[9px] tracking-widest uppercase text-lead/60">{type}</span>}
        </button>
        {!noLink && (
          <a
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${name} in a new window`}
            className="shrink-0 w-10 flex items-center justify-center text-lead/60 hover:text-[var(--page-accent)] hover:bg-secondary/60 transition-colors duration-150"
          >
            <ExternalLink size={14} />
          </a>
        )}
      </div>
      {open && (
        <div className="flex items-start gap-4 pl-8 pr-3 pt-1 pb-4">
          {thumbnail && (
            <img
              src={thumbnail}
              alt=""
              loading="lazy"
              className={`w-12 h-12 rounded-sm shrink-0 border border-border ${link.fit === "contain" ? "object-contain bg-parchment" : "object-cover"} ${link.darkInvert ? "dark:invert" : ""}`}
            />
          )}
          <div className="min-w-0">
            <p className="font-body text-sm text-lead leading-relaxed">{link.description}</p>
            {!noLink && (
              <a
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 mt-2.5 font-mono text-[11px] tracking-widest uppercase text-[var(--page-accent)] hover:underline"
              >
                Open link <ExternalLink size={12} />
              </a>
            )}
          </div>
        </div>
      )}
    </li>
  );
}

// The Resources list: headings, one-line sections that fold open, one-line links inside them.
export default function ResourceTree({ sections }) {
  const { hash } = useLocation();
  const [openSections, setOpenSections] = useState(() => new Set());
  const [openLinks, setOpenLinks] = useState(() => new Set());
  const [query, setQuery] = useState("");
  const groups = useMemo(() => grouped(sections), [sections]);
  const q = query.trim().toLowerCase();

  const flip = (set) => (key) => set((old) => { const next = new Set(old); if (!next.delete(key)) next.add(key); return next; });
  const toggleSection = flip(setOpenSections), toggleLink = flip(setOpenLinks);

  // /resources#some-section or #some-link (the site search uses these): open it, then bring it into view.
  useEffect(() => {
    const id = decodeURIComponent(hash.slice(1));
    if (!id) return undefined;
    const section = sections.find((s) => slugify(s.title) === id || s.links.some((l) => slugify(l.title) === id));
    if (!section) return undefined;
    setQuery("");
    setOpenSections((old) => new Set(old).add(section.title));
    const link = section.links.find((l) => slugify(l.title) === id);
    if (link) setOpenLinks((old) => new Set(old).add(`${section.title}/${link.title}`));
    const t = setTimeout(() => document.getElementById(id)?.scrollIntoView({ block: "start" }), 60);
    return () => clearTimeout(t);
  }, [hash, sections]);

  const matches = (section) => {
    if (!q || section.title.toLowerCase().includes(q)) return section.links;
    return section.links.filter((l) => `${l.title} ${l.description || ""}`.toLowerCase().includes(q));
  };
  const visible = groups
    .map((g) => ({ ...g, sections: g.sections.map((section) => ({ section, links: matches(section) })).filter((s) => !q || s.links.length) }))
    .filter((g) => g.sections.length);
  const allOpen = openSections.size === sections.length;

  return (
    <div>
      <div className="sticky top-[100px] md:top-16 z-40 mb-6 py-3 flex items-center gap-2 bg-parchment/95 backdrop-blur-sm border-b border-border/60">
        <label className="flex-1 min-w-0 flex items-center gap-2 border border-border px-3 h-10 rounded-sm focus-within:border-[var(--page-accent)]">
          <Search size={14} className="shrink-0 text-lead/60" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter resources"
            aria-label="Filter resources"
            className="flex-1 min-w-0 bg-transparent font-body text-base md:text-sm text-ink placeholder:text-lead/60 outline-none"
          />
          {query && <button type="button" onClick={() => setQuery("")} aria-label="Clear the filter" className="text-lead hover:text-ink"><X size={14} /></button>}
        </label>
        <button
          type="button"
          onClick={() => { setOpenLinks(new Set()); setOpenSections(allOpen ? new Set() : new Set(sections.map((s) => s.title))); }}
          disabled={!!q}
          className="shrink-0 inline-flex items-center gap-2 h-10 px-3 border border-border rounded-sm font-mono text-[11px] tracking-widest uppercase text-lead hover:text-ink hover:border-[var(--page-accent)] disabled:opacity-40 transition-colors duration-150"
        >
          {allOpen ? <ChevronsDownUp size={14} /> : <ChevronsUpDown size={14} />}
          <span className="hidden sm:inline">{allOpen ? "Close all" : "Open all"}</span>
          <span className="sr-only sm:hidden">{allOpen ? "Close all" : "Open all"}</span>
        </button>
      </div>

      {visible.length === 0 && <p className="font-body text-sm text-lead py-6">Nothing matches “{query}”.</p>}

      {visible.map((g) => (
        <div key={g.label} className="mb-7">
          <h2 className="font-mono text-[11px] tracking-[0.2em] uppercase mb-1.5" style={{ color: g.color }}>{g.label}</h2>
          <ul>
            {g.sections.map(({ section, links }) => {
              const open = !!q || openSections.has(section.title);
              return (
                <li key={section.title} id={slugify(section.title)} className="scroll-mt-48 md:scroll-mt-36">
                  <button
                    type="button"
                    onClick={() => toggleSection(section.title)}
                    disabled={!!q}
                    aria-expanded={open}
                    className="w-full flex items-center gap-2.5 py-2.5 pr-3 text-left hover:bg-secondary/60 transition-colors duration-150"
                  >
                    <ChevronRight size={16} className={`shrink-0 transition-transform duration-200 motion-reduce:transition-none ${open ? "rotate-90" : ""}`} style={{ color: g.color }} />
                    <span className="flex-1 min-w-0 font-body font-semibold text-base text-ink leading-snug">{section.title}</span>
                    <span className="shrink-0 font-mono text-xs text-lead/60">{links.length}</span>
                  </button>
                  {open && (
                    <div className="ml-[7px] pl-2 mb-3 border-l border-border">
                      {section.subtitle && <p className="font-body text-sm text-lead leading-relaxed pl-3 pr-3 pt-1 pb-2">{section.subtitle}</p>}
                      <ul>
                        {links.map((link) => {
                          const key = `${section.title}/${link.title}`;
                          return <Item key={key} link={link} open={openLinks.has(key)} onToggle={() => toggleLink(key)} noLink={!!section.disableUrls || !link.url} />;
                        })}
                        {section.title === "Books & Literature" && !q && <li><ReadingListLink slim /></li>}
                      </ul>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}
