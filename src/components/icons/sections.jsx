import React from "react";
import { LABS_COLOR, LABS_LABEL, LABS_PATH, DICE_COLOR, DICE_LABEL, DICE_PATH } from "@/lib/labs";

// The Bitcoin Guide's own section icons: one family, drawn here, no outside artwork.
//
// Shared language, so they read as a set:
//   - a 96 x 96 grid, one familiar object per icon, round corners, no outlines
//   - two tones of one colour: a solid part, and a soft part (class si-soft; its strength is set per theme in index.css)
//   - colour comes only from currentColor, so each place sets the section's accent and both themes work
//
// Decorative by default (aria-hidden). Pass `title` where the icon stands alone and needs a name.

function Svg({ name, size = 24, color, title, className = "", style, strokeWidth: _strokeWidth, children, ...rest }) {
  const label = title ? { role: "img", "aria-label": title } : { "aria-hidden": true, focusable: "false" };
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 96 96"
      width={size}
      height={size}
      fill="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`si si-${name} shrink-0 ${className}`.trim()}
      style={color ? { color, ...style } : style}
      {...label}
      {...rest}
    >
      {children}
    </svg>
  );
}

const line = { fill: "none", stroke: "currentColor" };

// Literature: an open book.
export function LiteratureIcon(props) {
  return (
    <Svg name="literature" {...props}>
      <path d="M45 29C38 22.5 25 20.5 11 23.5V70C25 67 38 69 45 76Z" />
      <path className="si-soft" d="M51 29C58 22.5 71 20.5 85 23.5V70C71 67 58 69 51 76Z" />
    </Svg>
  );
}

// Resources: a toolbox, with the sloped lid and two latches that tell it from a briefcase.
export function ResourcesIcon(props) {
  return (
    <Svg name="resources" {...props}>
      <path className="si-soft" d="M10 56h76v18a8 8 0 0 1-8 8H18a8 8 0 0 1-8-8z" />
      <path d="M20 31h56a6 6 0 0 1 4.8 2.4L86 40.5V52H10V40.5L15.2 33.4A6 6 0 0 1 20 31z" />
      <path {...line} strokeWidth="7" d="M31 30v-8a6 6 0 0 1 6-6h22a6 6 0 0 1 6 6v8" />
      <rect x="25" y="50" width="11" height="16" rx="3.5" />
      <rect x="60" y="50" width="11" height="16" rx="3.5" />
    </Svg>
  );
}

// OogaBooga Labs: the palm on Ooga Booga Land's island.
export function LabsIcon(props) {
  return (
    <Svg name="labs" {...props}>
      <path className="si-soft" d="M12 86Q48 64 84 86Z" />
      <path {...line} strokeWidth="7" d="M47 78C44.5 64 46 50 52 38" />
      <path className="si-soft" d="M53 36C44 24 28 26 17 43C28 36 42 36 53 36Z" />
      <path className="si-soft" d="M53 36C64 27 79 32 85 48C76 40 64 38 53 36Z" />
      <path d="M53 36C46 19 32 12 17 17C30 21 43 29 53 36Z" />
      <path d="M53 36C55 22 65 12 80 10C69 18 61 27 53 36Z" />
    </Svg>
  );
}

// The one icon with colours of its own: a white die with black dots, edged so it holds on a light page.
function Die() {
  return (
    <>
      <rect fill="#FFFFFF" stroke="#A8A29E" strokeWidth="3" x="13" y="13" width="70" height="70" rx="16" />
      <g fill="#111111">
        <circle cx="31" cy="31" r="7" />
        <circle cx="65" cy="31" r="7" />
        <circle cx="48" cy="48" r="7" />
        <circle cx="31" cy="65" r="7" />
        <circle cx="65" cy="65" r="7" />
      </g>
    </>
  );
}

// Dice / Passphrase, and Dice Rolls inside it: a die showing five.
export function DicePassphraseIcon(props) {
  return <Svg name="dice" {...props}><Die /></Svg>;
}
export function DiceIcon(props) {
  return <Svg name="die" {...props}><Die /></Svg>;
}

// Video Essays: a play button.
export function VideoEssaysIcon(props) {
  return (
    <Svg name="video" {...props}>
      <rect className="si-soft" x="9" y="19" width="78" height="58" rx="12" />
      <path stroke="currentColor" strokeWidth="5" d="M40 36L61 48L40 60Z" />
    </Svg>
  );
}

// Quantum: an atom.
export function QuantumIcon(props) {
  return (
    <Svg name="quantum" {...props}>
      <g {...line} strokeOpacity="0.72" strokeWidth="5.5">
        <ellipse cx="48" cy="48" rx="38" ry="14.5" />
        <ellipse cx="48" cy="48" rx="38" ry="14.5" transform="rotate(60 48 48)" />
        <ellipse cx="48" cy="48" rx="38" ry="14.5" transform="rotate(120 48 48)" />
      </g>
      <circle cx="48" cy="48" r="9.5" />
    </Svg>
  );
}

// Genesis Museum: the Satoshi statue from the side: a hooded figure bowed over a laptop, on a low plinth.
export function MuseumIcon(props) {
  return (
    <Svg name="museum" {...props}>
      <g className="si-soft">
        <rect x="8" y="80" width="80" height="9" rx="4" />
        <path d="M71.5 24.5H86a3.5 3.5 0 0 1 3.4 4.5L83 53a4.5 4.5 0 0 1-4.3 3.2H66.5a3.5 3.5 0 0 1-3.4-4.5L68.1 27a3.5 3.5 0 0 1 3.4-2.5z" />
        <rect x="54" y="49" width="20" height="7.2" rx="3.6" />
      </g>
      <circle cx="48" cy="22.5" r="14" />
      <path d="M36 28C22 34 12 50 12 66C12 72 16 76 22 76H70C75 76 77 71 73 67L64 60C61 58 57 58 54 60L45 64L51 33Z" />
    </Svg>
  );
}

// Passphrase, inside Dice / Passphrase: a key.
export function PassphraseIcon(props) {
  return (
    <Svg name="passphrase" {...props}>
      <path className="si-soft" fillRule="evenodd" d="M30 26a22 22 0 1 1 0 44a22 22 0 1 1 0-44zM30 39a9 9 0 1 0 0 18a9 9 0 1 0 0-18z" />
      <path {...line} strokeWidth="9" d="M53 48h31M82 48v13M68 48v10" />
    </Svg>
  );
}

// Dice / Passphrase where there is room for both tools: the die, a slash, the key in its own green.
export function DiceAndKey({ className = "", iconClassName = "" }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`.trim()} aria-hidden="true">
      <DicePassphraseIcon size={32} className={iconClassName} />
      <span className="font-mono text-2xl leading-none text-lead">/</span>
      <PassphraseIcon size={32} color={PASSPHRASE_COLOR} className={iconClassName} />
    </span>
  );
}

// Section accents. Labs and Dice keep theirs in src/lib/labs.js; the rest are the colours the site already used.
export const LITERATURE_COLOR = "#009DFF";
export const RESOURCES_COLOR = "#FF8C00";
export const VIDEO_ESSAYS_COLOR = "#FACC15";
export const QUANTUM_COLOR = "#EC4899";
export const PASSPHRASE_COLOR = "#16A34A";
export const MUSEUM_COLOR = "#A855F7";

// The registry: every section by name, with its icon, accent, label and path.
//   import { SECTION_ICONS, SectionIcon, QuantumIcon, QUANTUM_COLOR } from "@/components/icons/sections";
//   <SectionIcon name="quantum" size={32} />   (takes the section's accent unless `color` or a text colour class is given)
export const SECTION_ICONS = {
  literature: { Icon: LiteratureIcon, color: LITERATURE_COLOR, label: "Literature", path: "/literature" },
  resources: { Icon: ResourcesIcon, color: RESOURCES_COLOR, label: "Resources", path: "/resources" },
  labs: { Icon: LabsIcon, color: LABS_COLOR, label: LABS_LABEL, path: LABS_PATH },
  dice: { Icon: DicePassphraseIcon, color: DICE_COLOR, label: DICE_LABEL, path: DICE_PATH },
  video: { Icon: VideoEssaysIcon, color: VIDEO_ESSAYS_COLOR, label: "Video Essays", path: "/video-essays" },
  quantum: { Icon: QuantumIcon, color: QUANTUM_COLOR, label: "Quantum", path: "/quantum" },
  museum: { Icon: MuseumIcon, color: MUSEUM_COLOR, label: "Genesis Museum", path: "/genesis-museum" },
  // the two tools inside Dice / Passphrase
  diceRolls: { Icon: DiceIcon, color: DICE_COLOR, label: "Dice Rolls", path: "/dice-entropy" },
  passphrase: { Icon: PassphraseIcon, color: PASSPHRASE_COLOR, label: "Passphrase", path: "/passphrase" },
};

export function SectionIcon({ name, color, ...props }) {
  const entry = SECTION_ICONS[name];
  if (!entry) return null;
  return <entry.Icon color={color === undefined ? entry.color : color || undefined} {...props} />;
}
