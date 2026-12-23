import React from "react";
import { Link } from "react-router-dom";

const MARK = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/;
const LINK = "text-[var(--page-accent)] underline underline-offset-2 hover:text-primary transition-colors";

/** The dice guide's marked-up words (src/content/dice.js) as page text: **bold**, `code` and [label](address). */
export default function Rich({ children }) {
  return children.split(MARK).map((part, i) => {
    if (part.startsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (part.startsWith("`")) return <code key={i} className="font-mono text-xs bg-secondary px-1 py-0.5 rounded break-words">{part.slice(1, -1)}</code>;
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (!link) return <React.Fragment key={i}>{part}</React.Fragment>;
    if (link[2].startsWith("/")) return <Link key={i} to={link[2]} className="text-[#EF4444] underline underline-offset-2 hover:text-primary transition-colors">{link[1]}</Link>;
    return <a key={i} href={link[2]} target="_blank" rel="noopener noreferrer" className={LINK}>{link[1]}</a>;
  });
}
