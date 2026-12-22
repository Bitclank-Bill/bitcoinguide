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
  ENTROPYLAB_DESCRIPTION,
  ENTROPYLAB_BETA_NOTE,
} from "@/components/EntropyLabLink";
import { LABS_LABEL, LABS_TAGLINE, LABS_COLOR, OBL_ICON, OOGA_CHAT_ICON, MUSEUM_IMAGE, MUSEUM_PATH } from "@/lib/labs";

const cardClass =
  "group relative flex flex-col h-full x-card rounded-2xl bg-white dark:bg-card p-6 shadow-sm hover:shadow-md border border-black/5 dark:border-white/5 transition-shadow duration-300 overflow-hidden";

// EntropyLab and Ooga Booga Land side by side, the Genesis Museum and Ooga Chat across the full width below. EntropyLab is a third-party site and opens in a new window, as before.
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
        <div className="max-w-4xl mx-auto px-6 lg:px-12 grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className={cardClass}>
            <span className="x-strip absolute top-0 left-0 right-0 h-1" style={{ background: "linear-gradient(90deg, #16A34A, #FF8C00)" }} />
            <Image
              src={theme === "dark" ? ENTROPYLAB_THUMB_DARK : ENTROPYLAB_THUMB_LIGHT}
              alt="EntropyLab"
              className="w-12 h-12 rounded-lg mb-4 object-cover"
            />
            <h2 className="x-card-title font-body font-semibold text-ink text-lg mb-1 flex items-center gap-1.5">
              EntropyLab <ExternalLink size={13} className="text-lead" />
            </h2>
            <p className="font-body text-sm text-lead leading-relaxed mb-3">{ENTROPYLAB_DESCRIPTION}</p>
            <p className="font-mono text-[10px] tracking-[0.15em] uppercase text-amber-500 dark:text-amber-400 leading-relaxed mb-4">
              ⚠ {ENTROPYLAB_BETA_NOTE}
            </p>
            <a
              href={ENTROPYLAB_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="EntropyLab — open third-party site"
              className="mt-auto self-start inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.15em] uppercase px-3 py-1.5 rounded-md text-white"
              style={{ background: "linear-gradient(90deg, #16A34A, #FF8C00)" }}
            >
              Open site <ExternalLink size={11} />
            </a>
            <span className="font-mono text-[9px] tracking-[0.15em] uppercase text-lead/50 mt-2">(third-party site, new window)</span>
          </div>

          <Link to="/oogabooga-land" className={cardClass}>
            <span className="x-strip absolute top-0 left-0 right-0 h-1" style={{ background: `linear-gradient(90deg, ${LABS_COLOR}, transparent)` }} />
            <Image src={OBL_ICON} alt="" className="w-12 h-12 rounded-lg mb-4 object-cover" />
            <h2 className="x-card-title font-body font-semibold text-ink text-lg mb-1">Ooga Booga Land</h2>
            <p className="font-body text-sm text-lead leading-relaxed mb-3">Ooga Booga Land is a free 3D floating island you explore in your browser. Its cliff caves hold real projects, its arcade holds games, and the weather is the live Bitcoin mempool. It is built in plain JavaScript by the OogaBoogaX community, with no frameworks and no dependencies.</p>
            <p className="font-body text-sm text-lead leading-relaxed mb-3">Every voxel caveman on the island is a real contributor, and yours can be up there too. You don&apos;t need to be a programmer: describe your character, let AI write the one small file, and add it on GitHub with a few clicks.</p>
            <p className="font-body text-sm text-lead leading-relaxed mb-4">Inside: the Ooga Booga Land film and the step-by-step guide to getting your own Ooga and becoming a contributor, AI prompt included.</p>
            <span className="mt-auto inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.15em] uppercase text-lead group-hover:text-ink">
              Enter <ArrowRight size={12} />
            </span>
          </Link>

          <Link to={MUSEUM_PATH} className={`${cardClass} md:col-span-2`}>
            <span className="x-strip absolute top-0 left-0 right-0 h-1" style={{ background: "linear-gradient(90deg, #9333EA, transparent)" }} />
            <div className="grid md:grid-cols-[1fr_1.1fr] gap-5 md:gap-7 items-center">
              <img src={MUSEUM_IMAGE} alt="" loading="lazy" className="w-full aspect-video object-cover rounded-lg md:order-2" />
              <div>
                <MuseumIcon size={48} color={MUSEUM_COLOR} className="mb-3" />
                <h2 className="x-card-title font-body font-semibold text-ink text-lg mb-1">Genesis Museum</h2>
                <p className="font-body text-sm text-lead leading-relaxed mb-4">Walk through the technologies that led to Bitcoin, from 1974 to the first block, in a 3D room in your browser. No account needed.</p>
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.15em] uppercase text-lead group-hover:text-ink">
                  Enter <ArrowRight size={12} />
                </span>
              </div>
            </div>
          </Link>

          <Link to="/ooga-chat" className={`${cardClass} md:col-span-2`}>
            <span className="x-strip absolute top-0 left-0 right-0 h-1" style={{ background: "linear-gradient(90deg, #7C3AED, transparent)" }} />
            <Image src={OOGA_CHAT_ICON} alt="" className="w-12 h-12 rounded-lg mb-4 object-cover" />
            <h2 className="x-card-title font-body font-semibold text-ink text-lg mb-1">Ooga Chat</h2>
            <p className="font-body text-sm text-lead leading-relaxed mb-4 max-w-prose">Live voice chats from Ooga Booga Land, as an app of its own made for phones. Sign in with GitHub or X to listen, and ask the host if you&apos;d like to speak.</p>
            <span className="mt-auto inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.15em] uppercase text-lead group-hover:text-ink">
              Enter <ArrowRight size={12} />
            </span>
          </Link>
        </div>
      </section>

      <FooterSection />
    </div>
  );
}
