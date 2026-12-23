import React from "react";
import { Link } from "react-router-dom";
import { ExternalLink, ArrowRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import FooterSection from "@/components/FooterSection";
import { Image } from "@/components/ui/image";
import { useTheme } from "@/components/ThemeProvider";
import { LabsIcon, MuseumIcon, MUSEUM_COLOR } from "@/components/icons/sections";
import {
  ENTROPYLAB_URL,
  ENTROPYLAB_THUMB_LIGHT,
  ENTROPYLAB_THUMB_DARK,
  ENTROPYLAB_BETA_NOTE,
} from "@/components/EntropyLabLink";
import { LABS_LABEL, LABS_TAGLINE, LABS_COLOR, OBL_ICON, OOGA_CHAT_ICON, MUSEUM_PATH } from "@/lib/labs";

// One project: every card has the same parts in the same places, so the four stand equal.
function ProjectCard({ id, to, href, name, color, icon, text, note, action }) {
  const inner = (
    <>
      <span className="flex h-28 items-center justify-center border-b border-border" style={{ background: `radial-gradient(circle at 50% 60%, ${color}33, transparent 70%)` }}>
        <span className="flex h-16 w-16 items-center justify-center transition-transform duration-300 group-hover:scale-110 motion-reduce:transform-none">{icon}</span>
      </span>
      <span className="flex flex-1 flex-col p-5">
        <h2 className="x-card-title font-body font-semibold text-ink text-lg mb-2">{name}</h2>
        <span className="block font-body text-sm text-lead leading-relaxed">{text}</span>
        {note && <span className="mt-3 block font-body text-xs leading-relaxed text-amber-700 dark:text-amber-400">⚠ {note}</span>}
        <span className="mt-auto pt-5 inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.15em] uppercase text-lead group-hover:text-ink">
          {action} {href ? <ExternalLink size={12} /> : <ArrowRight size={12} />}
        </span>
      </span>
      <span className="x-strip absolute top-0 left-0 right-0 h-1" style={{ background: `linear-gradient(90deg, ${color}, transparent)` }} />
    </>
  );
  const className = "group relative flex flex-col h-full x-card rounded-2xl bg-white dark:bg-card shadow-sm hover:shadow-md border border-black/5 dark:border-white/5 transition-shadow duration-300 overflow-hidden scroll-mt-28";
  return href ? <a id={id} href={href} target="_blank" rel="noopener noreferrer" className={className}>{inner}</a> : <Link id={id} to={to} className={className}>{inner}</Link>;
}

// The four projects two by two, in the order of the home page's icons. EntropyLab is a third-party site and opens in a new window, as before.
export default function Labs() {
  const { theme } = useTheme();
  return (
    <div className="x-page min-h-screen bg-parchment">
      <Navbar />

      <section className="x-head relative pt-36 pb-2 md:pt-36 md:pb-4">
        <div className="x-rail absolute left-6 lg:left-12 top-0 bottom-0 w-px bg-border hidden md:block" />
        <div className="max-w-4xl mx-auto px-6 lg:px-12">
          <div className="flex items-center gap-3 mb-2">
            <LabsIcon className="h-12 w-12 md:h-14 md:w-14 text-[var(--page-accent)]" />
            <h1 className="x-title font-heading text-4xl md:text-5xl font-light text-ink leading-tight">{LABS_LABEL}</h1>
          </div>
          <p className="x-tagline font-heading text-lg text-lead italic mb-3">{LABS_TAGLINE}.</p>
          <div className="x-rule w-12 h-px bg-[var(--page-accent)]" />
        </div>
      </section>

      <section className="relative pb-20 pt-8">
        <div className="x-rail absolute left-6 lg:left-12 top-0 bottom-0 w-px bg-border hidden md:block" />
        <div className="max-w-4xl mx-auto px-6 lg:px-12 grid grid-cols-1 sm:grid-cols-2 sm:auto-rows-fr gap-5">
          <ProjectCard
            to={MUSEUM_PATH}
            name="Genesis Museum"
            color="#9333EA"
            icon={<MuseumIcon size={64} color={MUSEUM_COLOR} />}
            text="Walk through the technologies that led to Bitcoin, from 1974 to the first block, in a 3D room in your browser. No account needed."
            action="Enter"
          />
          <ProjectCard
            to="/oogabooga-land"
            name="Ooga Booga Land"
            color={LABS_COLOR}
            icon={<Image src={OBL_ICON} alt="" className="h-14 w-14 rounded-lg object-cover" />}
            text="A free 3D floating island to explore in your browser, with games, real projects in its caves and weather from the live Bitcoin mempool. Watch the film and see how to get your own Ooga."
            action="Enter"
          />
          <ProjectCard
            to="/ooga-chat"
            name="Ooga Chat"
            color="#7C3AED"
            icon={<Image src={OOGA_CHAT_ICON} alt="" className="h-14 w-14 rounded-lg object-cover" />}
            text="Live voice chats from Ooga Booga Land, as an app of its own made for phones. Sign in with GitHub or X to listen, and ask the host if you'd like to speak."
            action="Enter"
          />
          <ProjectCard
            id="entropylab"
            href={ENTROPYLAB_URL}
            name="EntropyLab"
            color="#FF8C00"
            icon={<Image src={theme === "dark" ? ENTROPYLAB_THUMB_DARK : ENTROPYLAB_THUMB_LIGHT} alt="" className="h-14 w-14 rounded-lg object-cover" />}
            text="A free, open-source Bitcoin calculator you save to a removable drive and run offline. Turn dice rolls or a seed into addresses, build multisig and inspect PSBTs."
            note={ENTROPYLAB_BETA_NOTE}
            action="Open third-party site"
          />
        </div>
      </section>

      <FooterSection />
    </div>
  );
}
