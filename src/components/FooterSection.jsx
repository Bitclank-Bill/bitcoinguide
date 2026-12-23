import React from "react";
import { Mail, Instagram } from "lucide-react";
import XLogo from "@/components/icons/XLogo";
import { LiteratureIcon, ResourcesIcon, LabsIcon, DicePassphraseIcon, VideoEssaysIcon, QuantumIcon, MuseumIcon } from "@/components/icons/sections";
import { Link } from "react-router-dom";
import { LatestBlock } from "@/components/BlockGlow";
import BeerTip from "@/components/BeerTip";
import { LABS_LABEL, LABS_PATH, LABS_TAGLINE, DICE_LABEL, DICE_PATH } from "@/lib/labs";


export default function FooterSection() {

  return (
    <footer className="x-footer relative border-t border-border py-3 md:py-4">
      <div className="x-rail absolute left-6 lg:left-12 top-0 bottom-0 w-px bg-border hidden md:block" />

      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="flex flex-col md:flex-row items-center md:items-center gap-4 md:gap-6">
          <div className="flex items-center gap-2 md:gap-2.5 md:flex-1 md:justify-start">
            <Link to="/literature" aria-label="Literature" className="flex items-center justify-center h-6 w-6 md:h-7 md:w-7 hover:opacity-70 transition-opacity duration-300">
              <LiteratureIcon className="text-[#009DFF]" size={20} />
            </Link>
            <Link to="/resources" aria-label="Resources" className="flex items-center justify-center h-6 w-6 md:h-7 md:w-7 hover:opacity-70 transition-opacity duration-300">
              <ResourcesIcon className="text-[#FF8C00]" size={20} />
            </Link>
            <Link to={LABS_PATH} aria-label={`${LABS_LABEL}: ${LABS_TAGLINE}`} className="group relative flex items-center justify-center h-6 w-6 md:h-7 md:w-7 hover:opacity-70 transition-opacity duration-300">
              <LabsIcon className="text-[var(--labs-accent)]" size={20} />
              <span className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-ink px-2 py-1 font-mono text-[9px] tracking-[0.15em] uppercase text-parchment opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                {LABS_LABEL}
              </span>
            </Link>
            <Link to={DICE_PATH} aria-label={DICE_LABEL} className="flex items-center justify-center h-6 w-6 md:h-7 md:w-7 hover:opacity-70 transition-opacity duration-300">
              <DicePassphraseIcon size={20} />
            </Link>
            <Link to="/video-essays" aria-label="Video Essays" className="flex items-center justify-center h-6 w-6 md:h-7 md:w-7 hover:opacity-70 transition-opacity duration-300">
              <VideoEssaysIcon className="text-[#FACC15]" size={20} />
            </Link>
            <Link to="/quantum" aria-label="Quantum" className="flex items-center justify-center h-6 w-6 md:h-7 md:w-7 hover:opacity-70 transition-opacity duration-300">
              <QuantumIcon className="text-[#EC4899]" size={20} />
            </Link>
            <Link to="/genesis-museum" aria-label="Genesis Museum" className="flex items-center justify-center h-6 w-6 md:h-7 md:w-7 hover:opacity-70 transition-opacity duration-300">
              <MuseumIcon className="text-[#A855F7]" size={20} />
            </Link>
          </div>

          <div className="flex items-center gap-3 md:flex-1 md:justify-end shrink-0">
            <BeerTip />
            <a
              href="https://x.com/bitclankbill"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="X"
              className="flex items-center justify-center h-7 w-7 md:h-8 md:w-8 text-lead hover:text-ink transition-colors duration-300"
            >
              <XLogo size={16} />
            </a>
            <a
              href="https://www.instagram.com/bitclankbill"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="flex items-center justify-center h-7 w-7 md:h-8 md:w-8 text-lead hover:text-ink transition-colors duration-300"
            >
              <Instagram size={18} />
            </a>
            <a
              href="mailto:bitcoinguideapp@proton.me"
              aria-label="Email"
              className="flex items-center justify-center h-7 w-7 md:h-8 md:w-8 text-lead hover:text-ink transition-colors duration-300"
            >
              <Mail size={18} />
            </a>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-border flex flex-col md:flex-row items-center justify-between gap-2">
          <p className="font-mono text-[10px] tracking-widest uppercase text-lead/40">
            © {new Date().getFullYear()} Bitclank Bill. All rights reserved.
          </p>
          <LatestBlock className="text-lead" />
          <div className="flex items-center gap-6">
            <p className="font-mono text-[10px] tracking-widest uppercase text-lead/40">
              SoV ≺ MoE
            </p>
            <p className="font-mono text-[10px] tracking-widest uppercase text-lead/40">
              Proof of Work — Not Proof of Stake
            </p>
          </div>
        </div>
      </div>
    </footer>);

}