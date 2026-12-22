import React from "react";
import { ExternalLink } from "lucide-react";

// The one showcased link above the list: a single slim row.
export default function FeaturedResource() {
  return (
    <a
      href="https://soapminer.com/"
      target="_blank"
      rel="noopener noreferrer"
      className="group flex items-center gap-4 mb-3 p-3 border border-[#FF8C00]/50 hover:border-[#FF8C00] bg-white dark:bg-card transition-colors duration-300"
    >
      <img src="/assets/images/ext/soapminer-logo.png" alt="Soap Miner logo" className="w-14 h-14 shrink-0 object-contain bg-white rounded-sm p-0.5" />
      <span className="flex-1 min-w-0">
        <span className="block font-body font-semibold text-base text-ink leading-tight">
          Soap Miner <span className="ml-1.5 font-mono font-normal text-[9px] tracking-[0.2em] uppercase text-[#FF8C00]">Featured</span>
        </span>
        <span className="block font-body text-sm text-lead leading-snug mt-1">Handmade tallow soap, priced in sats and paid in Bitcoin only.</span>
      </span>
      <ExternalLink size={16} className="shrink-0 mr-1 text-lead/60 group-hover:text-[#FF8C00] transition-colors duration-300" />
    </a>
  );
}
