import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { blockLink, blockWords, useBlocks } from "@/lib/blocks";
import "./block-glow.css";

const outside = (block) => ({ href: blockLink(block), target: "_blank", rel: "noopener noreferrer" });
const Note = () => <span className="block-note">Opens on mempool.space in a new tab</span>;

/** Every page glows orange for a few seconds when a Bitcoin block is found, and says which. `?glow` shows it at once. */
export default function BlockGlow() {
  const { latest, found } = useBlocks();
  const { pathname, search } = useLocation();
  const asked = new URLSearchParams(search).has("glow") && !!latest;
  const turn = found + (asked ? 1 : 0);
  const [on, setOn] = useState(false);

  useEffect(() => {
    if (turn) setOn(true);
  }, [turn]);

  if (!on || !latest || pathname === "/social-card") return null;
  return (
    <div className="block-glow" key={turn}>
      {/* It goes when its own fade ends, which waits while the mouse or the keyboard is on it. */}
      <a className="block-tag block-link" {...outside(latest)} onAnimationEnd={(e) => { if (e.target === e.currentTarget) setOn(false); }}>
        <i aria-hidden="true">₿</i>{blockWords(latest)}<ArrowUpRight size={14} aria-hidden="true" />
        <Note />
      </a>
    </div>
  );
}

/** The newest block, in small print. */
export function LatestBlock({ className = "" }) {
  const { latest } = useBlocks();
  if (!latest) return null;
  return (
    <a {...outside(latest)}
      className={`block-link relative font-mono text-[10px] tracking-widest uppercase whitespace-nowrap hover:text-ink transition-colors duration-300 ${className}`}>
      <span className="text-[#F7931A]" aria-hidden="true">■ </span>{blockWords(latest)}<Note />
    </a>
  );
}
