import { LatestBlock } from "@/components/BlockGlow";
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Sun, Moon, ExternalLink } from "lucide-react";
import OrangeCubeLogo from "@/components/OrangeCubeLogo";
import { useTheme } from "@/components/ThemeProvider";
import { Image } from "@/components/ui/image";
import { LiteratureIcon, ResourcesIcon, LabsIcon, DicePassphraseIcon, VideoEssaysIcon, QuantumIcon, QUANTUM_COLOR, DiceAndKey } from "@/components/icons/sections";
import { LABS_LABEL, LABS_PATH, LABS_TAGLINE, LABS_COLOR, DICE_LABEL, DICE_PATH, DICE_TAGLINE, DICE_COLOR } from "@/lib/labs";
import LabsProjects from "@/components/LabsProjects";
import DiceLinks from "@/components/DiceLinks";
import { ENTROPYLAB_DESCRIPTION, ENTROPYLAB_BETA_NOTE } from "@/components/EntropyLabLink";


// The six main tabs, in this order. OogaBooga Labs and Dice / Passphrase show their parts as links of their own.
const choices = [
  {
    to: "/literature",
    label: "Literature",
    tagline: "The essential essays & articles",
    icon: LiteratureIcon,
    color: "#009DFF",
    wide: true,
  },
  {
    to: "/resources",
    label: "Resources",
    tagline: "Everything to buy, store & understand",
    icon: ResourcesIcon,
    color: "#FF8C00",
    wide: true,
  },
  {
    to: LABS_PATH,
    label: LABS_LABEL,
    tagline: LABS_TAGLINE,
    icon: LabsIcon,
    links: LabsProjects,
    color: LABS_COLOR,
    wide: true,
  },
  {
    to: DICE_PATH,
    label: DICE_LABEL,
    tagline: DICE_TAGLINE,
    icon: DicePassphraseIcon,
    pair: true,
    links: DiceLinks,
    color: DICE_COLOR,
  },
  {
    to: "/video-essays",
    label: "Video Essays",
    tagline: "Short reels that bring the essays to life",
    icon: VideoEssaysIcon,
    color: "#FACC15",
  },
  {
    to: "/quantum",
    label: "Quantum",
    tagline: "The threat, the upgrades & what's decided",
    icon: QuantumIcon,
    color: QUANTUM_COLOR,
  },
];

export default function Landing() {
  const { theme, toggleTheme, setTheme } = useTheme();
  const [expandedLab, setExpandedLab] = useState(null);

  useEffect(() => {
    setTheme("dark");
  }, [setTheme]);

  return (
    <div className="x-page x-landing bg-parchment min-h-screen flex flex-col">
      <button
        onClick={toggleTheme}
        aria-label="Toggle light or dark theme"
        className="x-themebtn fixed top-9 right-5 z-50 flex items-center justify-center h-9 w-9 rounded-full border border-border bg-parchment/80 backdrop-blur-sm transition-colors duration-300 hover:text-ink"
      >
        {theme === "dark" ? <Sun size={16} className="text-yellow-400" /> : <Moon size={16} className="text-teal-500" />}
      </button>
      <section className="x-landing-main relative flex-1 flex items-center justify-center pt-16 pb-16 md:pt-24">
        <div className="max-w-6xl mx-auto px-6 lg:px-12 w-full">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="x-hero text-center mb-12 md:mb-16 relative z-50"
          >
            <h1 className="x-hero-title relative inline-flex items-center justify-center font-heading text-4xl md:text-6xl font-light text-ink leading-[0.95] tracking-tight">
              <OrangeCubeLogo className="absolute right-full mr-3 h-11 w-11 md:h-14 md:w-14 shrink-0" />
              Bitcoin Guide
            </h1>
            <p className="x-hero-sub font-heading text-base md:text-lg text-ink/70 italic max-w-lg mx-auto mt-4">
              A starting point for learning Bitcoin — choose a section below to begin.
            </p>
          </motion.div>

          <div className="x-tiles grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
            {choices.map((c, i) => {
              const isExternal = !!c.href;
              const isExpandable = !!c.expandable;
              const cardClassName =
                "x-tile group relative flex flex-col h-full x-card rounded-2xl bg-white dark:bg-card p-6 shadow-sm hover:shadow-md border border-black/5 dark:border-white/5 transition-shadow duration-300 overflow-hidden";
              const inner = (
                <>
                  <span
                    className="x-strip absolute top-0 left-0 right-0 h-1"
                    style={{ background: c.gradient ? c.gradient : `linear-gradient(90deg, ${c.color}, transparent)` }}
                  />
                  {c.thumb ? (
                    <Image
                      src={theme === "dark" ? c.thumb.dark : c.thumb.light}
                      alt={c.label}
                      className="w-9 h-9 rounded-lg mb-4 object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  ) : c.pair ? (
                    <DiceAndKey className="x-tile-pair" iconClassName="x-tile-icon" />
                  ) : (
                    React.createElement(c.icon, {
                      size: 32,
                      style: { color: c.color },
                      className: "x-tile-icon mb-4",
                    })
                  )}
                  <h3 className="x-tile-label font-body font-semibold text-ink text-lg mb-1 flex items-center gap-1.5">
                    {c.label}
                    {isExternal && <ExternalLink size={13} className="text-lead" />}
                  </h3>
                  {!c.links && <p className="x-tile-tag font-body text-sm text-lead">{c.tagline}</p>}
                </>
              );
              return (
                <motion.div
                  key={c.label}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.2 + i * 0.08 }}
                  className={c.wide ? "sm:col-span-2 lg:col-span-2" : ""}
                >
                  {isExpandable ? (
                    <div className={cardClassName}>
                      <button
                        type="button"
                        onClick={() => setExpandedLab((v) => (v === c.label ? null : c.label))}
                        className="text-left w-full"
                      >
                        {inner}
                      </button>
                      <AnimatePresence initial={false}>
                        {expandedLab === c.label && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            className="overflow-hidden"
                          >
                            <div className="pt-3 mt-3 border-t border-black/5 dark:border-white/10">
                              <p className="font-body text-sm text-lead leading-relaxed mb-3">
                                {ENTROPYLAB_DESCRIPTION}
                              </p>
                              <p className="font-mono text-[10px] tracking-[0.15em] uppercase mb-3" style={{ color: c.color }}>
                                ⚠ {ENTROPYLAB_BETA_NOTE}
                              </p>
                              <p className="font-mono text-[10px] tracking-[0.15em] uppercase text-lead/60 mb-3 flex items-center gap-1.5">
                                <ExternalLink size={11} /> External site — opens in a new window
                              </p>
                              <a
                                href={c.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.15em] uppercase px-4 py-2 rounded-md text-white"
                                style={{ background: c.gradient || c.color }}
                              >
                                Open EntropyLab <ExternalLink size={12} />
                              </a>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  ) : c.links ? (
                    // The tile opens the section's page; the links on top of it go straight to its parts, so the tile's link is a layer behind them.
                    <div className={cardClassName}>
                      <Link to={c.to} aria-label={c.label} className="absolute inset-0" />
                      <div className="pointer-events-none">{inner}</div>
                      {React.createElement(c.links, { className: "relative mt-2" })}
                    </div>
                  ) : isExternal ? (
                    <a href={c.href} target="_blank" rel="noopener noreferrer" className={cardClassName}>
                      {inner}
                    </a>
                  ) : (
                    <Link to={c.to} className={cardClassName}>
                      {inner}
                    </Link>
                  )}
                </motion.div>
              );
            })}
          </div>
          <p className="relative mt-8 text-center min-h-[1rem]"><LatestBlock className="text-lead" /></p>
        </div>
      </section>
    </div>
  );
}