import React from "react";
import { ExternalLink } from "lucide-react";

// The one showcased link above the sections. Always open, so nobody has to expand anything to see it.
export default function FeaturedResource() {
  return (
    <a
      href="https://soapminer.com/"
      target="_blank"
      rel="noopener noreferrer"
      className="x-card group relative flex flex-col sm:flex-row items-start sm:items-center gap-5 mb-8 p-6 rounded-2xl bg-white dark:bg-card border border-[#FF8C00]/50 hover:border-[#FF8C00] transition-colors duration-300 overflow-hidden"
    >
      <span className="x-strip absolute top-0 left-0 right-0 h-1" style={{ background: "linear-gradient(90deg, #FF8C00, transparent)" }} />
      <img src="/assets/images/ext/soapminer-logo.png" alt="Soap Miner logo" className="w-28 h-28 shrink-0 object-contain bg-white rounded-sm p-1" />
      <div className="flex-1 min-w-0">
        <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#FF8C00]">Featured</span>
        <h2 className="x-card-title font-heading text-xl text-ink leading-tight mt-1">Soap Miner</h2>
        <p className="font-body text-sm text-lead leading-relaxed mt-2">
          Handmade tallow soap, deodorants and balms, cut by hand and scented with essential oils. Priced in sats and paid in Bitcoin only, over Lightning or on-chain.
        </p>
        <span className="inline-flex items-center gap-1.5 mt-3 x-chip font-mono text-[10px] tracking-widest uppercase text-lead border border-border px-3 py-1.5 group-hover:text-[#FF8C00] group-hover:border-[#FF8C00] transition-colors duration-300">
          Visit soapminer.com <ExternalLink size={12} />
        </span>
      </div>
    </a>
  );
}
