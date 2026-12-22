import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { DiceAndKey, DiceIcon, PassphraseIcon } from "@/components/icons/sections";
import Navbar from "@/components/Navbar";
import FooterSection from "@/components/FooterSection";
import { DICE_LABEL, DICE_TAGLINE, DICE_COLOR } from "@/lib/labs";

const cardClass =
  "group relative flex flex-col h-full x-card rounded-2xl bg-white dark:bg-card p-6 shadow-sm hover:shadow-md border border-black/5 dark:border-white/5 transition-shadow duration-300 overflow-hidden";

const tools = [
  { to: "/dice-entropy", label: "Dice Rolls", tagline: "Generate seeds with dice entropy", icon: DiceIcon, color: DICE_COLOR },
  { to: "/passphrase", label: "Passphrase", tagline: "Dice-based BIP39 passphrase guide", icon: PassphraseIcon, color: "#16A34A" },
];

// One tab for the two dice tools; each keeps its own page.
export default function DicePassphrase() {
  return (
    <div className="x-page min-h-screen bg-parchment">
      <Navbar />

      <section className="x-head relative pt-36 pb-2 md:pt-36 md:pb-4">
        <div className="x-rail absolute left-6 lg:left-12 top-0 bottom-0 w-px bg-border hidden md:block" />
        <div className="max-w-4xl mx-auto px-6 lg:px-12">
          <div className="flex flex-col items-start md:flex-row md:items-center gap-3 mb-2">
            <DiceAndKey iconClassName="h-10 w-10 md:h-14 md:w-14" />
            <h1 className="x-title font-heading text-4xl md:text-5xl font-light text-ink leading-tight">{DICE_LABEL}</h1>
          </div>
          <p className="x-tagline font-heading text-lg text-lead italic mb-3">{DICE_TAGLINE}.</p>
          <div className="x-rule w-12 h-px bg-[var(--page-accent)]" />
        </div>
      </section>

      <section className="relative pb-20 pt-8">
        <div className="x-rail absolute left-6 lg:left-12 top-0 bottom-0 w-px bg-border hidden md:block" />
        <div className="max-w-4xl mx-auto px-6 lg:px-12 grid grid-cols-1 md:grid-cols-2 gap-5">
          {tools.map((t) => (
            <Link key={t.to} to={t.to} className={cardClass}>
              <span className="x-strip absolute top-0 left-0 right-0 h-1" style={{ background: `linear-gradient(90deg, ${t.color}, transparent)` }} />
              {React.createElement(t.icon, { size: 32, style: { color: t.color }, className: "mb-4 transition-transform duration-500 group-hover:scale-110" })}
              <h2 className="x-card-title font-body font-semibold text-ink text-lg mb-1">{t.label}</h2>
              <p className="font-body text-sm text-lead mb-4">{t.tagline}</p>
              <span className="mt-auto inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.15em] uppercase text-lead group-hover:text-ink">
                Open <ArrowRight size={12} />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <FooterSection />
    </div>
  );
}
