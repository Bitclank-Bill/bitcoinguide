import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { ChevronRight, ChevronsDownUp, ChevronsUpDown } from "lucide-react";
import Navbar from "@/components/Navbar";
import FooterSection from "@/components/FooterSection";
import { QuantumIcon } from "@/components/icons/sections";
import { Fact } from "@/components/quantum/parts";
import { BuildingBlocks, Compare, ExposedCoins, Hashstone, HowAttack, HowFar, SourceList, ThisMonth, WhatToDo } from "@/components/quantum/sections";
import { BLOCKS, HASHSTONE, SECTIONS, SHORT, UPDATED } from "@/content/quantum";

// The words, numbers and sources are in src/content/quantum.js; this is only the page around them.
const BODY = {
  "how-an-attack-works": HowAttack,
  "exposed-coins": ExposedCoins,
  "december-2026": ThisMonth,
  "building-blocks": BuildingBlocks,
  "waystone-vs-hashstone": Compare,
  hashstone: Hashstone,
  "how-far-off": HowFar,
  "what-you-can-do": WhatToDo,
  sources: SourceList,
};
const GROUPS = [...new Set(SECTIONS.map((s) => s.group))];
// Which fold a #hash lives in: a section itself, or a building block or a part of Hashstone inside one.
const INSIDE = Object.fromEntries([...BLOCKS.map((b) => [b.id, "building-blocks"]), ...HASHSTONE.parts.map((p) => [p.id, "hashstone"])]);
const foldFor = (id) => INSIDE[id] || SECTIONS.find((s) => s.id === id)?.id;

export default function Quantum() {
  const { hash, key } = useLocation();
  // The first section starts open, so there is a drawing to see; a #hash opens only its own.
  const [open, setOpen] = useState(() => new Set(hash ? [] : [SECTIONS[0].id]));
  const allOpen = open.size === SECTIONS.length;
  const toggle = (id) => setOpen((old) => { const next = new Set(old); if (!next.delete(id)) next.add(id); return next; });

  useEffect(() => {
    const before = document.title;
    document.title = "Quantum · Bitcoin Guide";
    return () => { document.title = before; };
  }, []);

  // /quantum#some-section (the site search uses these): open it, then bring it into view.
  useEffect(() => {
    let id = hash.slice(1);
    try { id = decodeURIComponent(id); } catch { /* keep it as it came */ }
    const fold = foldFor(id);
    if (!fold) return undefined;
    setOpen((old) => new Set(old).add(fold));
    const t = setTimeout(() => document.getElementById(id)?.scrollIntoView({ block: "start" }), 60);
    return () => clearTimeout(t);
  }, [hash, key]);

  return (
    <div className="x-page q-page min-h-screen bg-parchment">
      <Navbar />

      <section className="x-head relative pt-36 pb-2 md:pt-36 md:pb-4">
        <div className="x-rail absolute left-6 lg:left-12 top-0 bottom-0 w-px bg-border hidden md:block" />
        <div className="max-w-4xl mx-auto px-6 lg:px-12">
          <div className="flex items-center gap-3 mb-2">
            <QuantumIcon className="h-12 w-12 md:h-14 md:w-14 text-[#EC4899]" />
            <h1 className="x-title font-heading text-4xl md:text-5xl font-light text-ink leading-tight">Quantum</h1>
          </div>
          <p className="x-tagline font-heading text-lg text-lead italic mb-3">Could a quantum computer break Bitcoin, and what is being done?</p>
          <div className="x-rule w-12 h-px bg-[var(--page-accent)]" />
        </div>
      </section>

      <section className="relative pb-20 pt-4">
        <div className="x-rail absolute left-6 lg:left-12 top-0 bottom-0 w-px bg-border hidden md:block" />
        <div className="max-w-4xl mx-auto px-6 lg:px-12">
          <div className="q-short mb-8">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 mb-4">
              <h2 className="q-h font-body font-semibold text-lg text-ink">The short version</h2>
              <p className="font-mono text-xs text-lead">Last updated {UPDATED}</p>
            </div>
            <ul className="grid sm:grid-cols-2 gap-x-8 gap-y-5">
              {SHORT.map((s) => (
                <li key={s.lead}>
                  <p className="font-body font-semibold text-base text-ink leading-snug mb-0.5">{s.lead}</p>
                  <Fact text={s.text} src={s.src} />
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-center justify-between gap-3 mb-5 pb-3 border-b border-border/60">
            <p className="font-body text-sm text-lead">Tap a line to open it.</p>
            <button
              type="button"
              onClick={() => setOpen(allOpen ? new Set() : new Set(SECTIONS.map((s) => s.id)))}
              className="shrink-0 inline-flex items-center gap-2 h-10 px-3 border border-border rounded-sm font-mono text-[11px] tracking-widest uppercase text-lead hover:text-ink hover:border-[var(--page-accent)] transition-colors duration-150"
            >
              {allOpen ? <ChevronsDownUp size={14} aria-hidden="true" /> : <ChevronsUpDown size={14} aria-hidden="true" />}
              {allOpen ? "Close all" : "Open all"}
            </button>
          </div>

          {GROUPS.map((g) => (
            <div key={g} className="mb-7">
              <h2 className="font-mono text-[11px] tracking-[0.2em] uppercase mb-1.5 text-[var(--page-accent)]">{g}</h2>
              <ul>
                {SECTIONS.filter((s) => s.group === g).map((s) => {
                  const isOpen = open.has(s.id), Body = BODY[s.id];
                  return (
                    <li key={s.id} id={s.id} className="scroll-mt-32 md:scroll-mt-24">
                      <h3 className="q-h">
                        <button
                          type="button"
                          onClick={() => toggle(s.id)}
                          aria-expanded={isOpen}
                          aria-controls={`${s.id}-body`}
                          className="w-full flex items-start gap-2.5 py-3 pr-3 text-left hover:bg-secondary/60 transition-colors duration-150"
                        >
                          <ChevronRight size={16} aria-hidden="true" className={`shrink-0 mt-1 text-[var(--page-accent)] transition-transform duration-200 motion-reduce:transition-none ${isOpen ? "rotate-90" : ""}`} />
                          <span className="min-w-0">
                            <span className="block font-body font-semibold text-base text-ink leading-snug">{s.title}</span>
                            <span className="block font-body font-normal text-[15px] text-lead leading-snug mt-0.5">{s.answer}</span>
                          </span>
                        </button>
                      </h3>
                      <div id={`${s.id}-body`} hidden={!isOpen} className="ml-[7px] pl-4 md:pl-5 pt-2 pb-6 mb-3 border-l border-border">
                        {isOpen && <div className="space-y-6"><Body /></div>}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <FooterSection />
    </div>
  );
}
