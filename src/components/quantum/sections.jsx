import React from "react";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Check, Eye, EyeOff, Lock, X } from "lucide-react";
import { ATTACK, BLOCKS, COMPARE, EXPOSED, FAR, HASHSTONE, HURRY, NEWS, NEWS_LEAD, SIZES, SOURCES, SOURCE_GROUPS, TODO, TODO_NOTE, TWO_WAYS } from "@/content/quantum";
import { Cite, Fact, Figure, Key, OutLink } from "@/components/quantum/parts";

// What is inside each fold on the Quantum page. The words and numbers are in src/content/quantum.js.

// Two arrows between a pair of boxes: forward is easy, back is what an attacker wants.
function Between({ breakable, label }) {
  const tone = breakable ? "q-text-open" : "q-text-safe";
  return (
    <li className="q-between">
      <span className="flex items-center gap-1.5 text-lead">
        <ArrowRight size={18} aria-hidden="true" className="hidden md:block" /><ArrowDown size={18} aria-hidden="true" className="md:hidden" />
        <span className="font-body text-sm">Easy</span>
      </span>
      <span className="flex items-center gap-1.5">
        <span className={`inline-flex shrink-0 ${tone}`}>
          {breakable
            ? <><ArrowLeft size={22} strokeWidth={2.5} aria-hidden="true" className="hidden md:block" /><ArrowUp size={22} strokeWidth={2.5} aria-hidden="true" className="md:hidden" /></>
            : <Lock size={18} strokeWidth={2.5} aria-hidden="true" />}
        </span>
        <span className="font-body text-sm font-semibold text-ink leading-tight">{label}</span>
      </span>
    </li>
  );
}

export function HowAttack() {
  return (
    <>
      <Fact {...ATTACK.intro} />
      <Figure title="Which step could quantum undo?" src={ATTACK.backSrc}>
        <ol className="q-chain">
          {ATTACK.steps.map((s, i) => (
            <React.Fragment key={s.name}>
              <li className={`q-box ${i === 1 ? "q-box-open" : ""}`}>
                <span className="block font-mono font-semibold text-[15px] text-ink">{s.name}</span>
                <span className="block font-body text-sm text-lead leading-snug mt-1">{s.note}</span>
              </li>
              {ATTACK.back[i] && <Between {...ATTACK.back[i]} />}
            </React.Fragment>
          ))}
        </ol>
        <ul className="mt-4 grid md:grid-cols-2 gap-x-6 gap-y-2">
          {ATTACK.back.map((b) => (
            <li key={b.label} className="flex gap-2.5 font-body text-sm text-ink/90 leading-snug">
              <span aria-hidden="true" className={`q-dot mt-1 ${b.breakable ? "q-open" : "q-safe"}`} />
              <span><b className="font-semibold">{b.label}.</b> {b.note}</span>
            </li>
          ))}
        </ul>
      </Figure>
      <Figure title="Two chances to attack" note={ATTACK.windowsIntro}>
        <ul className="space-y-5">
          {ATTACK.windows.map((w) => (
            <li key={w.name}>
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-body font-semibold text-[15px] text-ink">{w.name}</span>
                <span className="font-mono text-sm text-ink text-right">{w.time}</span>
              </div>
              <div aria-hidden="true" className="q-track mt-1.5"><span className="q-open" style={{ width: `${w.width}%` }} /></div>
              <Fact text={w.text} src={w.src} className="mt-2" />
            </li>
          ))}
        </ul>
        <p className="font-body text-sm text-lead mt-4">The bars show the idea. They are not to scale.</p>
      </Figure>
      <Fact {...ATTACK.mining} />
    </>
  );
}

export function ExposedCoins() {
  return (
    <>
      <Figure title="Is the public key already showing?" src={EXPOSED.typesSrc}>
        <ul>
          {EXPOSED.types.map((t) => (
            <li key={t.name} className="q-type">
              <span className="font-mono text-[15px] font-semibold text-ink whitespace-nowrap">{t.prefix}</span>
              <span className="min-w-0">
                <span className="block font-body font-semibold text-[15px] text-ink leading-snug">{t.name}{t.draft && <span className="q-tag ml-2">Draft</span>}</span>
                <span className="block font-body text-sm text-lead leading-snug mt-0.5">{t.note}</span>
              </span>
              <span className={`flex items-center gap-1.5 font-body text-sm font-semibold whitespace-nowrap ${t.showing ? "q-text-open" : "q-text-safe"}`}>
                {t.showing ? <Eye size={16} aria-hidden="true" /> : <EyeOff size={16} aria-hidden="true" />}
                {t.showing ? "Showing" : "Hidden"}
              </span>
            </li>
          ))}
        </ul>
      </Figure>
      <Fact {...EXPOSED.reuse} />
      <Figure title="Share of all bitcoin with its key showing" note={EXPOSED.barNote} summary={`Between ${EXPOSED.low} and ${EXPOSED.high} percent, depending on who counts and when.`}>
        <div aria-hidden="true">
          <div className="q-track q-track-tall">
            <span className="q-open" style={{ width: `${EXPOSED.low}%` }} />
            <span className="q-open q-range" style={{ width: `${EXPOSED.high - EXPOSED.low}%` }} />
          </div>
          <div className="grid grid-cols-3 font-mono text-xs text-lead mt-1.5"><span>0%</span><span className="text-center">50%</span><span className="text-right">100%</span></div>
        </div>
        <ul className="mt-4 grid sm:grid-cols-2 gap-4">
          {EXPOSED.estimates.map((e) => (
            <li key={e.who}>
              <span className="block font-mono font-semibold text-xl text-ink">{e.share}</span>
              <span className="block font-body text-sm text-ink/90">{e.btc}. {e.who}, {e.when}</span>
              <Cite src={e.src} />
            </li>
          ))}
        </ul>
        <Fact {...EXPOSED.estimateNote} className="mt-4" />
      </Figure>
      <Fact {...EXPOSED.split} />
    </>
  );
}

export function ThisMonth() {
  return (
    <>
      <div className="q-note">
        <p className="font-body font-semibold text-base text-ink leading-snug mb-1.5">{NEWS_LEAD.title}</p>
        <Fact text={NEWS_LEAD.text} src={NEWS_LEAD.src} />
        <ul className="mt-3 space-y-3">
          {NEWS_LEAD.points.map((p) => (
            <li key={p.text} className="flex gap-2.5"><span aria-hidden="true" className="text-[var(--page-accent)] font-mono">–</span><Fact {...p} /></li>
          ))}
        </ul>
      </div>
      <ol className="q-line">
        {NEWS.map((n) => (
          <li key={n.date} className={n.big ? "q-line-big" : ""}>
            <span className="font-mono text-sm font-semibold text-ink whitespace-nowrap">{n.date}</span>
            <div className="min-w-0">
              <h4 className="q-h font-body font-semibold text-[15px] text-ink leading-snug mb-1">{n.title}</h4>
              <Fact text={n.text} src={n.src} />
            </div>
          </li>
        ))}
      </ol>
      <div>
        <h4 className="q-h font-body font-semibold text-base text-ink leading-snug mb-3">{HURRY.title}</h4>
        <div className="grid md:grid-cols-2 gap-4">
          {HURRY.sides.map((x) => (
            <div key={x.name} className="q-box">
              <p className="mb-3 font-mono font-bold text-lg text-ink">{x.name}</p>
              <ul className="space-y-3">{x.points.map((p) => <li key={p.text}><Fact {...p} /></li>)}</ul>
            </div>
          ))}
        </div>
      </div>
      <Fact {...HURRY.note} />
    </>
  );
}

// P2MR drawn: the address, and the ways to spend behind it.
function HiddenPaths() {
  return (
    <div className="q-paths" role="img" aria-label="An address with three ways to spend behind it. Only the one that is used gets shown; the other two stay hidden.">
      <span className="q-box font-mono font-semibold text-[15px] text-ink text-center">bc1z…</span>
      <ul>
        <li className="q-path q-path-used"><Eye size={16} aria-hidden="true" />The way you use: shown</li>
        <li className="q-path"><EyeOff size={16} aria-hidden="true" />Another way: hidden</li>
        <li className="q-path"><EyeOff size={16} aria-hidden="true" />Another way: hidden</li>
      </ul>
    </div>
  );
}

function TwoWays() {
  return (
    <Figure title={TWO_WAYS.title} src={TWO_WAYS.src}>
      <div className="grid sm:grid-cols-2 gap-3">
        {TWO_WAYS.ways.map((w) => (
          <div key={w.name} className="q-box">
            <p className="font-body font-semibold text-[15px] text-ink">{w.name}</p>
            <p className="font-mono text-base font-semibold text-ink mt-0.5">{w.size}</p>
            <p className="font-body text-sm q-text-safe font-semibold mt-1">{w.needs}</p>
            <p className="font-body text-sm text-ink/90 leading-snug mt-1.5">{w.text}</p>
          </div>
        ))}
      </div>
    </Figure>
  );
}

function SizeChart() {
  const max = Math.max(...SIZES.rows.map((r) => r.bytes));
  const pct = (n) => `${(n / max) * 100}%`;
  return (
    <Figure title={SIZES.title} note={SIZES.note}>
      <Key open="Quantum could break it" safe="Designed to resist quantum" />
      <ul className="space-y-3.5">
        {SIZES.rows.map((r) => (
          <li key={r.name}>
            <div className="flex items-baseline justify-between gap-3">
              <span className="font-body text-[15px] text-ink leading-snug"><b className="font-semibold">{r.name}</b> <span className="text-sm text-lead">{r.use}</span></span>
              <span className="font-mono text-sm font-semibold text-ink whitespace-nowrap">{r.label || r.bytes}</span>
            </div>
            <div aria-hidden="true" className="q-bar mt-1">
              <span className={r.safe ? "q-safe" : "q-open"} style={{ width: pct(r.from || r.bytes) }} />
              {r.from && <span className="q-safe q-range" style={{ width: pct(r.bytes - r.from) }} />}
            </div>
          </li>
        ))}
      </ul>
      <Cite src={[...new Set(SIZES.rows.flatMap((r) => r.src))]} />
    </Figure>
  );
}

export function BuildingBlocks() {
  return (
    <>
      {BLOCKS.map((b) => (
        <section key={b.id} id={b.id} className="scroll-mt-48 md:scroll-mt-36 space-y-3">
          <div>
            <h4 className="q-h font-mono font-bold text-lg text-ink leading-tight">{b.name} <span className="font-body font-normal text-sm text-lead">{b.tag}</span></h4>
            <p className="font-body font-semibold text-[15px] text-ink mt-1">{b.line}</p>
          </div>
          {b.warning && <p className="inline-flex items-center gap-2 font-body font-semibold text-[15px] q-text-open"><X size={18} strokeWidth={3} aria-hidden="true" />{b.warning}</p>}
          <Fact text={b.text} src={b.src} />
          {b.id === "p2mr" && <HiddenPaths />}
          {b.id === "shrincs" && <TwoWays />}
          {b.id === "shrincs" && <Fact {...TWO_WAYS.two} />}
          <Fact {...b.limit} />
        </section>
      ))}
      <SizeChart />
      <Fact {...SIZES.why} />
    </>
  );
}

function YesNo({ yes, who }) {
  return (
    <span className="flex items-center justify-center">
      {yes ? <Check size={20} strokeWidth={3} aria-hidden="true" className="text-ink" /> : <X size={20} strokeWidth={3} aria-hidden="true" className="text-lead/70" />}
      <span className="sr-only">{who}: {yes ? "allowed" : "not allowed"}</span>
    </span>
  );
}

export function Compare() {
  return (
    <>
      <p className="font-mono text-sm text-lead">{COMPARE.asOf}</p>
      <Fact {...COMPARE.same} />
      <Figure title="What may guard coins in the new address?" src={COMPARE.optionsSrc}>
        <Key open="Quantum could break it" safe="Includes quantum-resistant SHRINCS" />
        <ul className="q-options">
          <li className="q-option font-mono text-[13px] sm:text-sm font-semibold text-ink" aria-hidden="true"><span /><span className="text-center">Waystone</span><span className="text-center">Hashstone</span></li>
          {COMPARE.options.map((o) => (
            <li key={o.name} className={`q-option ${o.waystone !== o.hashstone ? "q-option-key" : ""}`}>
              <span className="flex items-center gap-2.5 font-body text-[15px] text-ink leading-tight"><span aria-hidden="true" className={`q-dot ${o.safe ? "q-safe" : "q-open"}`} />{o.name}</span>
              <YesNo yes={o.waystone} who="Waystone" /><YesNo yes={o.hashstone} who="Hashstone" />
            </li>
          ))}
        </ul>
        <p className="font-body text-sm text-lead leading-snug mt-3">{COMPARE.optionsNote}</p>
      </Figure>
      <dl className="q-versus">
        {COMPARE.rows.map((r) => (
          <div key={r.label}>
            <dt className="font-body font-semibold text-sm text-lead">{r.label}</dt>
            <dd><b className="q-who">Waystone</b>{r.waystone}</dd>
            <dd><b className="q-who">Hashstone</b>{r.hashstone}</dd>
            <dd className="q-versus-src"><Cite src={r.src} /></dd>
          </div>
        ))}
      </dl>
      <div>
        <h4 className="q-h font-body font-semibold text-base text-ink leading-snug mb-3">The disagreement: {COMPARE.question}</h4>
        <div className="grid md:grid-cols-2 gap-4">
          {COMPARE.sides.map((s) => (
            <div key={s.name} className="q-box">
              <p className="mb-3"><span className="font-mono font-bold text-lg text-ink">{s.name}</span> <span className="font-body text-sm text-lead ml-1">{s.who}</span></p>
              <ul className="space-y-3">{s.points.map((p) => <li key={p.text}><Fact {...p} /></li>)}</ul>
            </div>
          ))}
        </div>
      </div>
      <Fact {...COMPARE.between} />
      <Fact {...COMPARE.granted} />
      <Fact {...COMPARE.old} />
    </>
  );
}

// A plain list where each item opens with a bold line.
function Leads({ items }) {
  return (
    <ul className="space-y-4">
      {items.map((t) => (
        <li key={t.lead}>
          <p className="font-body font-semibold text-[15px] text-ink leading-snug mb-0.5">{t.lead}</p>
          <Fact text={t.text} src={t.src} />
        </li>
      ))}
    </ul>
  );
}

// The same address on two days: which way out is shown, and which stays hidden.
function TwoDays({ s }) {
  return (
    <Figure title={s.title} summary={s.summary} src={s.src}>
      <Key open="Shown when you pay" safe="Stays hidden" />
      <div className="grid md:grid-cols-2 gap-x-8 gap-y-6" aria-hidden="true">
        {s.states.map((d) => (
          <div key={d.name}>
            <p className="font-body text-[15px] text-ink mb-2.5"><b className="font-semibold">{d.name}.</b> {d.note}</p>
            <div className="q-paths">
              <span className="q-box font-mono font-semibold text-[15px] text-ink text-center">bc1z…</span>
              <ul>
                {s.ways.map((w, i) => (
                  <li key={w} className={`q-path ${i === d.used ? "q-path-used" : "q-path-kept"}`}>{i === d.used ? <Eye size={16} /> : <EyeOff size={16} />}{w}</li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </Figure>
  );
}

function RoomChart({ c }) {
  const max = Math.max(...c.rows.map((r) => r.vb));
  const pct = (n) => `${(n / max) * 100}%`;
  return (
    <Figure title={c.title} note={c.note} src={c.src}>
      <Key open="Quantum could break it" safe="Designed to resist quantum" />
      <ul className="space-y-3.5">
        {c.rows.map((r) => (
          <li key={r.name}>
            <div className="flex items-baseline justify-between gap-3">
              <span className="font-body text-[15px] text-ink leading-snug"><b className="font-semibold">{r.name}</b> <span className="text-sm text-lead">{r.use}</span></span>
              <span className="font-mono text-sm font-semibold text-ink whitespace-nowrap">{r.label || r.vb}</span>
            </div>
            <div aria-hidden="true" className="q-bar mt-1">
              <span className={r.safe ? "q-safe" : "q-open"} style={{ width: pct(r.from || r.vb) }} />
              {r.from && <span className="q-safe q-range" style={{ width: pct(r.vb - r.from) }} />}
            </div>
          </li>
        ))}
      </ul>
    </Figure>
  );
}

const STATE = { done: "Done", now: "Now", next: "Not started" };
function Path({ p }) {
  return (
    <Figure title={p.title} summary={p.summary}>
      <ol className="q-steps">
        {p.steps.map((s) => (
          <li key={s.name} className={`q-step-${s.state}`} aria-current={s.state === "now" ? "step" : undefined}>
            <span aria-hidden="true" className="q-step-dot">{s.state === "done" && <Check size={13} strokeWidth={3.5} />}</span>
            <div className="min-w-0">
              <p className="flex flex-wrap items-baseline gap-x-2.5 leading-snug mb-0.5">
                <span className="font-body font-semibold text-[15px] text-ink">{s.name}</span>
                <span className={s.state === "now" ? "q-here" : "font-body text-sm text-lead"}>{s.state === "now" ? "We are here" : STATE[s.state]}</span>
              </p>
              <Fact text={s.text} src={s.src} />
            </div>
          </li>
        ))}
      </ol>
    </Figure>
  );
}

export function Hashstone() {
  const h = HASHSTONE;
  const body = {
    "hashstone-changes": <><Leads items={h.changes.list} /><Fact {...h.changes.same} /><Fact {...h.changes.moved} /></>,
    "hashstone-spend": (
      <>
        <TwoDays s={h.spend} />
        <ol className="space-y-4">
          {h.spend.steps.map((t, i) => (
            <li key={t.lead} className="flex gap-3.5">
              <span aria-hidden="true" className="font-mono font-semibold text-base text-[var(--page-accent)] leading-snug">{i + 1}</span>
              <div>
                <p className="font-body font-semibold text-[15px] text-ink leading-snug mb-0.5">{t.lead}</p>
                <Fact text={t.text} src={t.src} />
              </div>
            </li>
          ))}
        </ol>
        <div className="q-note">
          <p className="font-body font-semibold text-base text-ink leading-snug mb-3">{h.spend.failsTitle}</p>
          <Leads items={h.spend.fails} />
        </div>
      </>
    ),
    "hashstone-cost": <><RoomChart c={h.cost} />{h.cost.facts.map((f) => <Fact key={f.text} {...f} />)}</>,
    "hashstone-you": (
      <>
        <div className="grid md:grid-cols-2 gap-4">
          {h.you.columns.map((c) => (
            <div key={c.name} className="q-box">
              <p className="font-mono font-bold text-base text-ink mb-3">{c.name}</p>
              <ul className="space-y-3">{c.points.map((p) => <li key={p.text}><Fact {...p} /></li>)}</ul>
            </div>
          ))}
        </div>
        <Fact {...h.you.hardware} />
      </>
    ),
    "hashstone-old": h.old.map((f) => <Fact key={f.text} {...f} />),
    "hashstone-drafts": (
      <>
        <ul>
          {h.drafts.rows.map((r) => (
            <li key={r.name} className="q-draft">
              <span className="font-body font-semibold text-[15px] text-ink leading-snug">{r.name}</span>
              <span className="q-tag whitespace-nowrap">{r.state}</span>
              <Fact text={r.what} src={r.src} />
            </li>
          ))}
        </ul>
        {h.drafts.code.map((f) => <Fact key={f.text} {...f} />)}
      </>
    ),
    "hashstone-people": (
      <>
        <Fact {...h.people.authors} />
        <div className="q-note">
          <p className="font-body font-semibold text-base text-ink leading-snug mb-1.5">{h.people.verdict.title}</p>
          <Fact text={h.people.verdict.text} src={h.people.verdict.src} />
          <ul className="mt-3 space-y-3">
            {h.people.verdict.points.map((p) => (
              <li key={p.text} className="flex gap-2.5"><span aria-hidden="true" className="text-[var(--page-accent)] font-mono">–</span><Fact {...p} /></li>
            ))}
          </ul>
        </div>
        {h.people.sides.map((s) => (
          <div key={s.name}>
            <h5 className="q-h font-body font-semibold text-[15px] text-ink mb-1">{s.name}</h5>
            <ul>
              {s.people.map((p) => (
                <li key={p.who} className="q-voice">
                  <span className="font-body text-[15px] text-ink leading-snug"><b className="font-semibold">{p.who}</b> <span className="text-sm text-lead whitespace-nowrap">{p.when}</span></span>
                  <Fact text={p.text} src={p.src} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </>
    ),
    "hashstone-open": <Leads items={h.open} />,
    "hashstone-path": <><Path p={h.path} /><Fact {...h.path.note} /><Fact {...h.path.next} /></>,
  };
  return (
    <>
      <p className="font-mono text-sm text-lead">{h.asOf}</p>
      <Fact {...h.intro} />
      <Fact {...h.history} />
      <nav aria-label="Parts of Hashstone in depth">
        <ul className="grid sm:grid-cols-2 gap-x-8">
          {h.parts.map((p) => <li key={p.id}><Link to={`#${p.id}`} className="block py-1.5 font-body text-[15px] text-ink underline decoration-border underline-offset-4 hover:text-[var(--page-accent)]">{p.title}</Link></li>)}
        </ul>
      </nav>
      {h.parts.map((p) => (
        <section key={p.id} id={p.id} className="q-part scroll-mt-48 md:scroll-mt-36 space-y-5">
          <h4 className="q-h font-body font-semibold text-lg text-ink leading-snug">{p.title}</h4>
          {body[p.id]}
        </section>
      ))}
    </>
  );
}

export function HowFar() {
  const max = Math.max(...FAR.rows.map((r) => r.value));
  return (
    <>
      <Figure title={FAR.title}>
        <ul className="space-y-4">
          {FAR.rows.map((r) => (
            <li key={r.name}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <span className="font-body text-[15px] text-ink leading-snug"><b className="font-semibold">{r.name}</b>{r.note && <span className="text-sm text-lead"> {r.note}</span>}</span>
                <span className="font-mono text-sm font-semibold text-ink whitespace-nowrap">{r.label}</span>
              </div>
              <div aria-hidden="true" className="q-bar mt-1"><span className={r.now ? "q-now" : "q-open"} style={{ width: `${(r.value / max) * 100}%` }} /></div>
            </li>
          ))}
        </ul>
        <Cite src={FAR.rows.flatMap((r) => r.src)} />
      </Figure>
      <Fact {...FAR.note} />
      <Fact {...FAR.falling} />
      <div>
        <h4 className="q-h font-body font-semibold text-base text-ink mb-2">{FAR.viewsTitle}</h4>
        <ul>
          {FAR.views.map((v) => (
            <li key={v.big} className="q-view">
              <span className="font-mono font-semibold text-base text-ink leading-snug">{v.big}</span>
              <Fact text={v.text} src={v.src} />
            </li>
          ))}
        </ul>
      </div>
      <Fact {...FAR.other} />
    </>
  );
}

export function WhatToDo() {
  return (
    <>
      <ol className="space-y-4">
        {TODO.map((t, i) => (
          <li key={t.lead} className="flex gap-3.5">
            <span aria-hidden="true" className="font-mono font-semibold text-base text-[var(--page-accent)] leading-snug">{i + 1}</span>
            <div>
              <p className="font-body font-semibold text-[15px] text-ink leading-snug mb-0.5">{t.lead}</p>
              <Fact text={t.text} src={t.src} />
            </div>
          </li>
        ))}
      </ol>
      <p className="font-body text-sm text-lead">{TODO_NOTE}</p>
    </>
  );
}

export function SourceList() {
  return (
    <div className="grid md:grid-cols-2 gap-x-8 gap-y-6">
      {SOURCE_GROUPS.map((g) => (
        <div key={g.key}>
          <h4 className="q-h font-body font-semibold text-[15px] text-ink mb-2">{g.label}</h4>
          <ul className="space-y-2.5">
            {Object.entries(SOURCES).filter(([, s]) => s.group === g.key).map(([key, s]) => (
              <li key={key} className="leading-snug"><OutLink url={s.url}>{s.label}</OutLink><span className="block font-body text-sm text-lead leading-snug">{s.by}</span></li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
