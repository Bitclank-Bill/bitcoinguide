import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

// The two dice tools as links, side by side. No icons: the tile already shows the dice and the key above them.
const TOOLS = [
  { to: "/dice-entropy", name: "Dice Rolls", what: "Make a seed" },
  { to: "/passphrase", name: "Passphrase", what: "Add to a seed" },
];

export default function DiceLinks({ className = "" }) {
  return (
    <ul className={`grid grid-cols-2 gap-2 ${className}`.trim()}>
      {TOOLS.map((t) => (
        <li key={t.to}>
          <Link to={t.to} className="group/p flex h-full flex-col gap-0.5 px-3 py-2 border border-border hover:border-[hsl(var(--primary))] hover:bg-secondary/60 focus-visible:border-[hsl(var(--primary))] transition-colors duration-200">
            <span className="flex items-center justify-between gap-1 font-mono text-xs text-ink">
              {t.name} <ArrowRight size={12} className="shrink-0 text-lead" />
            </span>
            <span className="font-mono text-[10px] text-lead">{t.what}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
