import React from "react";
import { DiceIcon } from "@/components/icons/sections";
import Navbar from "@/components/Navbar";
import FooterSection from "@/components/FooterSection";
import AlternativeVideoLink from "@/components/dice/AlternativeVideoLink";
import OfflineInstructionsPdf from "@/components/dice/OfflineInstructionsPdf";
import EntropyExplainer from "@/components/dice/EntropyExplainer";
import EntropyLabLink from "@/components/EntropyLabLink";
import Rich from "@/components/dice/Rich";
import { COLDCARD, EXAMPLE, FINAL, HARDWARE, INTRO, NOTES, RECORD, REMINDER, SPARROW, STEPS, VERIFY, WARNING, WHY_BASE_10 } from "@/content/dice";
import { ExternalLink, AlertTriangle, CheckCircle } from "lucide-react";
import { Image } from "@/components/ui/image";

// The words are in src/content/dice.js, which the printable PDF uses too.
const Dots = ({ items, className = "space-y-2 pl-2 border-l border-border" }) => (
  <ul className={className}>
    {items.map((item) => (
      <li key={item} className="font-body text-sm text-lead leading-relaxed flex gap-2">
        <span className="text-[var(--page-accent)] mt-1">•</span>
        <span className="min-w-0"><Rich>{item}</Rich></span>
      </li>
    ))}
  </ul>
);

const PartHead = ({ n, children }) => (
  <div className="flex gap-3 items-baseline mb-3">
    <span className="flex-shrink-0 flex items-center justify-center h-6 w-6 rounded-full border border-[var(--page-accent)] text-[var(--page-accent)] font-mono text-[10px]">
      {n}
    </span>
    <h3 className="font-heading text-lg text-ink">{children}</h3>
  </div>
);

export default function DiceEntropy() {
  return (
    <div className="x-page min-h-screen bg-parchment">
      <Navbar />

      <section className="x-head relative pt-36 pb-2 md:pt-36 md:pb-4">
        <div className="x-rail absolute left-6 lg:left-12 top-0 bottom-0 w-px bg-border hidden md:block" />
        <div className="max-w-4xl mx-auto px-6 lg:px-12">
          <div className="flex items-center gap-3 mb-2">
            <DiceIcon className="h-12 w-12 md:h-14 md:w-14" />
            <h1 className="x-title font-heading text-4xl md:text-5xl font-light text-ink leading-tight">
              Dice Rolls & Entropy
            </h1>
          </div>
          <p className="x-tagline font-heading text-lg text-lead italic mb-3">
            Generate a verifiably random Bitcoin seed phrase using physical dice.
          </p>
          <div className="x-rule w-12 h-px bg-[var(--page-accent)]" />

          <EntropyExplainer />

          <div className="mt-4 max-w-xl space-y-3">
            <OfflineInstructionsPdf />
          </div>

          <div className="mt-4 border border-border bg-secondary/30 rounded-sm p-4">
            <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-lead mb-2">
              Prefer to save the page itself?
            </p>
            <p className="font-body text-sm text-lead leading-relaxed mb-2">
              You can keep these instructions without a PDF by saving this page directly to your device:
            </p>
            <ul className="space-y-1.5 pl-2 border-l border-border">
              <li className="font-body text-sm text-lead leading-relaxed flex gap-2">
                <span className="text-[var(--page-accent)] mt-1">•</span>
                <span><strong>Desktop:</strong> Press <code className="font-mono text-xs bg-secondary px-1 py-0.5 rounded">Ctrl+S</code> (Windows/Linux) or <code className="font-mono text-xs bg-secondary px-1 py-0.5 rounded">Cmd+S</code> (Mac) and choose <strong>Save as Web Page (Complete)</strong>.</span>
              </li>
              <li className="font-body text-sm text-lead leading-relaxed flex gap-2">
                <span className="text-[var(--page-accent)] mt-1">•</span>
                <span><strong>Mobile (Chrome/Safari):</strong> Open the browser menu and tap <strong>Download page</strong> or <strong>Add to Reading List</strong> for offline access.</span>
              </li>
              <li className="font-body text-sm text-lead leading-relaxed flex gap-2">
                <span className="text-[var(--page-accent)] mt-1">•</span>
                <span>Open the saved file on an offline (air-gapped) machine whenever you need it.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="relative pb-20">
        <div className="x-rail absolute left-6 lg:left-12 top-0 bottom-0 w-px bg-border hidden md:block" />
        <div className="max-w-3xl mx-auto px-6 lg:px-12 pt-10 space-y-10">

          {/* High-visibility disclaimer */}
          <div className="border-2 border-red-500/70 bg-red-50 dark:bg-red-950/20 rounded-sm p-5">
            <div className="flex gap-2 items-start">
              <AlertTriangle size={18} className="text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-red-600 dark:text-red-400 mb-1.5">
                  {WARNING.title}
                </p>
                <p className="font-body text-sm text-ink leading-relaxed [&_strong]:underline">
                  <Rich>{WARNING.text}</Rich>
                </p>
              </div>
            </div>
          </div>

          {/* Intro */}
          <div>
            <p className="font-body text-base text-lead leading-relaxed">
              {INTRO}
            </p>
          </div>

          {/* Steps */}
          <div>
            <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-lead mb-4">Steps</p>
            <ol className="space-y-4">
              {STEPS.map((s, i) => (
                <li key={s.text} className="flex gap-4">
                  <span className="flex-shrink-0 flex items-center justify-center h-6 w-6 rounded-full border border-[var(--page-accent)] text-[var(--page-accent)] font-mono text-[10px] mt-0.5">
                    {i + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="font-body text-base text-ink leading-relaxed"><Rich>{s.text}</Rich></p>
                    {s.sub && <Dots items={s.sub} className="mt-2 space-y-1.5 pl-2 border-l border-border" />}
                  </div>
                </li>
              ))}
            </ol>
            <p className="font-body text-sm text-lead leading-relaxed mt-4"><Rich>{WHY_BASE_10}</Rich></p>
          </div>

          {/* Worked example, made-up rolls only */}
          <div className="border border-[var(--page-accent)] rounded-sm p-5">
            <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[var(--page-accent)] mb-2">{EXAMPLE.title}</p>
            <p className="font-body text-sm text-ink/90 leading-relaxed mb-2">{EXAMPLE.before}</p>
            <p className="font-mono text-sm text-lead leading-relaxed mb-2">{EXAMPLE.rolls}</p>
            <p className="font-body text-sm text-ink/90 leading-relaxed mb-2"><Rich>{EXAMPLE.middle}</Rich></p>
            <p className="font-mono text-sm text-lead leading-relaxed mb-2">{EXAMPLE.words}</p>
            <p className="font-body text-sm text-ink/90 leading-relaxed"><Rich>{EXAMPLE.after}</Rich></p>
          </div>

          {/* Important notes */}
          <div className="border border-border rounded-sm p-5 bg-secondary/30">
            <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-lead mb-3">Important Notes</p>
            <ul className="space-y-2">
              {NOTES.map((note, i) => (
                <li key={i} className="flex gap-2 text-sm text-lead font-body leading-relaxed">
                  <CheckCircle size={14} className="text-[var(--page-accent)] shrink-0 mt-0.5" />
                  {note}
                </li>
              ))}
            </ul>
          </div>

          {/* COLDCARD's seed-generation flaw: words and sources in src/content/dice.js */}
          <div id="coldcard" className="border border-orange-400/60 bg-orange-50/40 dark:bg-orange-950/20 rounded-sm p-5 scroll-mt-24">
            <div className="flex gap-2 items-start">
              <AlertTriangle size={16} className="text-orange-500 shrink-0 mt-0.5" />
              <div className="min-w-0 space-y-2">
                <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-orange-600 dark:text-orange-400">
                  {COLDCARD.title}
                </p>
                {COLDCARD.text.map((p) => <p key={p} className="font-body text-sm text-ink/90 leading-relaxed">{p}</p>)}
                <p className="font-body text-sm text-ink/90 leading-relaxed flex flex-wrap gap-x-5 gap-y-1">
                  {COLDCARD.links.map((l) => (
                    <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="text-[var(--page-accent)] underline underline-offset-2 hover:text-primary transition-colors">{l.label}</a>
                  ))}
                </p>
                <p className="font-body text-xs text-lead leading-relaxed">{COLDCARD.read}</p>
              </div>
            </div>
          </div>

          {/* Security reminder */}
          <div className="border border-orange-400/60 bg-orange-50/40 dark:bg-orange-950/20 rounded-sm p-5">
            <div className="flex gap-2 items-start">
              <AlertTriangle size={16} className="text-orange-500 shrink-0 mt-0.5" />
              <div>
                <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-orange-600 dark:text-orange-400 mb-1">
                  {REMINDER.title}
                </p>
                <p className="font-body text-sm text-ink/90 leading-relaxed">
                  {REMINDER.text}
                </p>
              </div>
            </div>
          </div>

          {/* CTA */}
          <a
            href="https://github.com/iancoleman/bip39/releases/latest"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 border border-[var(--page-accent)] text-[var(--page-accent)] hover:bg-[var(--page-accent)] hover:text-parchment transition-colors duration-300 px-5 py-3 font-mono text-xs tracking-[0.2em] uppercase"
          >
            Download the Ian Coleman BIP39 Tool
            <ExternalLink size={14} />
          </a>

          <p className="font-mono text-[10px] tracking-widest uppercase text-lead/40">
            Source: iancoleman.io/bip39 — open-source, MIT licensed
          </p>

          {/* EntropyLab — alternative air-gapped calculator */}
          <div>
            <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-lead mb-4">
              Also Try
            </p>
            <div className="max-w-xl">
              <EntropyLabLink color="#8B5CF6" openLabel="Open EntropyLab" />
            </div>
          </div>

          {/* What to do next */}
          <div>
            <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-lead mb-4">What to Do Next</p>
            <p className="font-heading text-lg text-ink/80 italic mb-6">
              After Generating the Seed on Ian Coleman BIP39 Tool
            </p>

            <div className="mb-8">
              <PartHead n={1}>{RECORD.title}</PartHead>
              <p className="font-body text-sm text-lead leading-relaxed mb-3">{RECORD.intro}</p>
              <Dots items={RECORD.items} />
              <p className="font-body text-sm text-ink/80 leading-relaxed mt-3 italic">{RECORD.after}</p>
            </div>

            <div className="mb-8">
              <PartHead n={2}>{VERIFY.title}</PartHead>
              <Dots items={VERIFY.items} />
            </div>

            <div className="mb-8">
              <PartHead n={3}>{SPARROW.title}</PartHead>
              <p className="font-body text-sm text-ink/90 leading-relaxed mb-3"><Rich>{SPARROW.intro}</Rich></p>
              <ol className="space-y-2 pl-2 border-l border-border">
                {SPARROW.items.map((item, i) => (
                  <React.Fragment key={item.text}>
                    <li className="font-body text-sm text-lead leading-relaxed flex gap-2"><span className="text-[var(--page-accent)] font-mono text-xs mt-0.5">{i + 1}.</span><span><Rich>{item.text}</Rich></span></li>
                    {item.sub?.map((s) => (
                      <li key={s} className="font-body text-sm text-lead leading-relaxed flex gap-2 pl-4"><span className="text-[var(--page-accent)] mt-1">◦</span><span><Rich>{s}</Rich></span></li>
                    ))}
                  </React.Fragment>
                ))}
              </ol>
              <div className="mt-4 border border-border bg-secondary/30 rounded-sm p-4">
                <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[var(--page-accent)] mb-1">{SPARROW.checkTitle}</p>
                <p className="font-body text-sm text-ink/90 leading-relaxed"><Rich>{SPARROW.check}</Rich></p>
              </div>
            </div>

            <div className="mb-8">
              <PartHead n={4}>{HARDWARE.title}</PartHead>
              <p className="font-body text-sm text-lead leading-relaxed mb-3">{HARDWARE.intro}</p>
              <Dots items={HARDWARE.items} />
              <p className="font-body text-sm text-ink/80 leading-relaxed mt-3">{HARDWARE.after}</p>
              <p className="font-body text-sm text-ink/80 leading-relaxed mt-2 italic"><Rich>{HARDWARE.best}</Rich></p>
            </div>

            <div className="mb-8">
              <PartHead n={5}>{FINAL.title}</PartHead>
              <Dots items={FINAL.items} />
            </div>
          </div>

          {/* Alternative to dice roll — coin flip with 256 coins */}
          <div>
            <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-lead mb-4">Alternative to Dice Roll</p>
            <h2 className="font-heading text-2xl md:text-3xl font-light text-ink leading-tight mb-5">
              Coin Flip with 256 Coins
            </h2>
            <Image
              src="/assets/images/61d4446ff_IMG_0093.jpeg"
              alt="How to make a 24-word seed phrase with 256 coins"
              className="w-full max-w-md rounded-sm mb-5"
            />
            <div className="max-w-xl">
              <AlternativeVideoLink />
            </div>
          </div>
        </div>
      </section>

      <FooterSection />
    </div>
  );
}