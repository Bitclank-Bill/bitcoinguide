import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { blockWords, useBlocks } from "@/lib/blocks";
import "./block-glow.css";

/** Every page glows orange for a few seconds when a Bitcoin block is found, and says which. `?glow` shows it at once. */
export default function BlockGlow() {
  const { latest, found } = useBlocks();
  const { pathname, search } = useLocation();
  const asked = new URLSearchParams(search).has("glow") && !!latest;
  const turn = found + (asked ? 1 : 0);
  const [on, setOn] = useState(false);

  useEffect(() => {
    if (!turn) return undefined;
    setOn(true);
    const t = setTimeout(() => setOn(false), 12000);
    return () => clearTimeout(t);
  }, [turn]);

  if (!on || !latest || pathname === "/social-card") return null;
  return (
    <div className="block-glow" key={turn}>
      <p><i aria-hidden="true">₿</i>{blockWords(latest)}</p>
    </div>
  );
}

/** The newest block, in small print. */
export function LatestBlock({ className = "" }) {
  const { latest } = useBlocks();
  if (!latest) return null;
  return (
    <a href={`https://mempool.space/block/${latest.id}`} target="_blank" rel="noopener noreferrer" aria-label={`Latest Bitcoin block: ${blockWords(latest)}`}
      className={`font-mono text-[10px] tracking-widest uppercase whitespace-nowrap hover:text-ink transition-colors duration-300 ${className}`}>
      <span className="text-[#F7931A]" aria-hidden="true">■ </span>{blockWords(latest)}
    </a>
  );
}
