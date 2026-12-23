import { Link } from "react-router-dom";
import { Image } from "@/components/ui/image";
import { useTheme } from "@/components/ThemeProvider";
import { MuseumIcon, MUSEUM_COLOR } from "@/components/icons/sections";
import { ENTROPYLAB_THUMB_LIGHT, ENTROPYLAB_THUMB_DARK } from "@/components/EntropyLabLink";
import { LABS_PATH, MUSEUM_PATH, OBL_ICON, OOGA_CHAT_ICON } from "@/lib/labs";

// The four OogaBooga Labs projects as icon links, side by side. EntropyLab goes to its card on the Labs page, where its
// makers' warning is, and not straight to the outside site.
export default function LabsProjects({ className = "" }) {
  const { theme } = useTheme();
  const projects = [
    { to: MUSEUM_PATH, name: "Genesis Museum", short: "Museum", icon: <MuseumIcon size={30} color={MUSEUM_COLOR} /> },
    { to: "/oogabooga-land", name: "Ooga Booga Land", short: "Island", src: OBL_ICON },
    { to: "/ooga-chat", name: "Ooga Chat", short: "Chat", src: OOGA_CHAT_ICON },
    { to: `${LABS_PATH}#entropylab`, name: "EntropyLab", short: "Entropy", src: theme === "dark" ? ENTROPYLAB_THUMB_DARK : ENTROPYLAB_THUMB_LIGHT },
  ];
  return (
    <ul className={`grid grid-cols-4 gap-2 ${className}`.trim()}>
      {projects.map((p) => (
        <li key={p.name}>
          <Link to={p.to} aria-label={p.name} title={p.name} className="group/p flex flex-col items-center gap-1 py-1.5 border border-border hover:border-[hsl(var(--primary))] hover:bg-secondary/60 focus-visible:border-[hsl(var(--primary))] transition-colors duration-200">
            <span className="flex h-9 w-9 items-center justify-center">
              {p.icon || <Image src={p.src} alt="" className="h-8 w-8 rounded-md object-cover" />}
            </span>
            <span className="font-mono text-[10px] text-lead group-hover/p:text-ink">{p.short}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
