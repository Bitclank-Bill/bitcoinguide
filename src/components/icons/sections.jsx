import React from "react";
import { LABS_COLOR, LABS_LABEL, LABS_PATH, DICE_COLOR, DICE_LABEL, DICE_PATH } from "@/lib/labs";

// The Bitcoin Guide's own section icons: one family, drawn here, no outside artwork.
//
// Shared language, so they read as a set:
//   - a 24 x 24 grid with the drawing kept inside 2..22
//   - one 1.75 outline, square ends, mitred joins, boxes with a 1.5 corner
//   - duotone: a faint tint of the same colour (class si-tint) behind the outline
//   - one solid "pixel" detail per icon (class si-px): a cursor, a pip, a block
//   - colour comes only from currentColor, so each place sets the section's accent and both themes work
//
// The part marked si-move is what stirs when a landing tile is hovered (see "Section icons" in index.css);
// nothing moves anywhere else, or when the visitor asks for reduced motion.
//
// Decorative by default (aria-hidden). Pass `title` where the icon stands alone and needs a name.

const TINT = 0.2;

function Svg({ name, size = 24, color, title, className = "", style, strokeWidth: _strokeWidth, children, ...rest }) {
  const label = title ? { role: "img", "aria-label": title } : { "aria-hidden": true, focusable: "false" };
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="square"
      strokeLinejoin="miter"
      className={`si si-${name} shrink-0 ${className}`.trim()}
      style={color ? { color, ...style } : style}
      {...label}
      {...rest}
    >
      {children}
    </svg>
  );
}

const tint = { className: "si-tint", fill: "currentColor", fillOpacity: TINT, stroke: "none" };
const px = { fill: "currentColor", stroke: "none" };

// Literature: an open book, the left page set in type, the right page a prompt with the cursor still blinking:
// the white paper and everything written since, read at the source.
export function LiteratureIcon(props) {
  return (
    <Svg name="literature" {...props}>
      <path {...tint} d="M12 6.5 3 4.5v13.5l9 2z" />
      <path d="M12 6.5 3 4.5v13.5l9 2 9-2V4.5z" />
      <path d="M12 7v12.5" />
      <path strokeWidth="1.3" d="M5.8 8.6l3.6.8M5.8 11.6l3.6.8M5.8 14.6l2.2.5" />
      <path strokeWidth="1.3" d="M14.6 9.6l1.8 1.5-1.8 2.1" />
      <rect className="si-px si-move" {...px} x="17.1" y="11.5" width="2.2" height="2.9" />
    </Svg>
  );
}

// Resources: blocks stacked into a pyramid, the newest one settling on top: tools to build on, and a stack of sats.
export function ResourcesIcon(props) {
  return (
    <Svg name="resources" {...props}>
      <rect x="2.9" y="13" width="8.2" height="8.1" rx="1.5" />
      <rect x="12.9" y="13" width="8.2" height="8.1" rx="1.5" />
      <path className="si-px" {...px} d="M5 15.1h1.7v1.7H5zM15 15.1h1.7v1.7H15z" />
      <g className="si-move">
        <rect {...tint} x="7.9" y="2.9" width="8.2" height="8.1" rx="1.5" />
        <rect x="7.9" y="2.9" width="8.2" height="8.1" rx="1.5" />
        <rect className="si-px" {...px} x="10.6" y="5.5" width="2.8" height="2.8" />
      </g>
    </Svg>
  );
}

// OogaBooga Labs: the Ooga caveman's own face in the family's line: the messy mop with its three tufts, the one heavy
// brow, plain square eyes, the broad nose and the single tooth, on the same boxy head as the pixel character.
export function LabsIcon(props) {
  return (
    <Svg name="labs" {...props}>
      <rect {...tint} x="6.2" y="7.6" width="11.6" height="13" rx="1.5" />
      <path d="M6.2 12.6v6.5a1.5 1.5 0 0 0 1.5 1.5h8.6a1.5 1.5 0 0 0 1.5-1.5v-6.5" />
      <path className="si-px" {...px} d="M4.4 11.6V6H6V4h2.4v1.2h1.8V2.6H13v2h2V3.6h2.6V6h2v5.6h-1.8v-4H6.2v4z" />
      <path {...px} fillOpacity="0.55" d="M3.9 12.6h1.4v2.6H3.9zM18.7 12.6h1.4v2.6h-1.4zM11 13.8h2v2.1h-2z" />
      <g className="si-move">
        <rect className="si-px" {...px} x="7.7" y="10" width="8.6" height="1.5" />
        <rect className="si-px" {...px} x="8.6" y="12.3" width="1.9" height="1.9" />
        <rect className="si-px" {...px} x="13.5" y="12.3" width="1.9" height="1.9" />
      </g>
      <path strokeWidth="1.3" d="M9.6 17.7h4.8" />
      <rect className="si-px" {...px} x="10.3" y="17.7" width="1.5" height="1.5" />
    </Svg>
  );
}

// Dice / Passphrase: a die that is also the bow of a key: the rolls are the entropy, and the entropy is the key.
export function DicePassphraseIcon(props) {
  return (
    <Svg name="dice" {...props}>
      <path d="M12 15.6v6M12.9 18.3h2.8M12.9 21.6h1.6" />
      <g className="si-move">
        <rect {...tint} x="5.4" y="2.4" width="13.2" height="13.2" rx="1.5" />
        <rect x="5.4" y="2.4" width="13.2" height="13.2" rx="1.5" />
        <rect className="si-px" {...px} x="7.8" y="4.8" width="2.3" height="2.3" />
        <rect className="si-px" {...px} x="10.85" y="7.85" width="2.3" height="2.3" />
        <rect className="si-px" {...px} x="13.9" y="10.9" width="2.3" height="2.3" />
      </g>
    </Svg>
  );
}

// Video Essays: one frame of film with its sprocket holes and a play mark: a reel is a chain of frames, block after block.
export function VideoEssaysIcon(props) {
  return (
    <Svg name="video" {...props}>
      <rect {...tint} x="2.4" y="8.2" width="19.2" height="7.6" />
      <rect x="2.4" y="3.9" width="19.2" height="16.2" rx="1.5" />
      <path strokeWidth="1.3" d="M3 8.2h18M3 15.8h18" />
      <path
        className="si-px"
        {...px}
        d="M5 5.4h1.8v1.6H5zM9 5.4h1.8v1.6H9zM13.2 5.4H15v1.6h-1.8zM17.2 5.4H19v1.6h-1.8zM5 17h1.8v1.6H5zM9 17h1.8v1.6H9zM13.2 17H15v1.6h-1.8zM17.2 17H19v1.6h-1.8z"
      />
      <path className="si-px si-move" {...px} d="M10.2 9.6v4.8l4.4-2.4z" />
    </Svg>
  );
}

// Quantum: two orbits crossing around a nucleus that is a block, with one electron caught mid-orbit:
// the quantum machine circling Bitcoin's keys.
export function QuantumIcon(props) {
  return (
    <Svg name="quantum" {...props}>
      <circle {...tint} cx="12" cy="12" r="4.6" />
      <ellipse cx="12" cy="12" rx="10.2" ry="4.1" transform="rotate(-45 12 12)" />
      <g className="si-move">
        <ellipse cx="12" cy="12" rx="10.2" ry="4.1" transform="rotate(45 12 12)" />
        <rect className="si-px" {...px} x="17.4" y="17.4" width="3" height="3" stroke="none" />
      </g>
      <rect className="si-px" {...px} x="10.3" y="10.3" width="3.4" height="3.4" />
    </Svg>
  );
}

// The two tools inside Dice / Passphrase, in the same hand.

// Dice Rolls: one die, five up.
export function DiceIcon(props) {
  return (
    <Svg name="die" {...props}>
      <rect {...tint} x="3.4" y="3.4" width="17.2" height="17.2" rx="1.5" />
      <rect x="3.4" y="3.4" width="17.2" height="17.2" rx="1.5" />
      <path
        className="si-px"
        {...px}
        d="M6.6 6.6h2.6v2.6H6.6zM14.8 6.6h2.6v2.6h-2.6zM10.7 10.7h2.6v2.6h-2.6zM6.6 14.8h2.6v2.6H6.6zM14.8 14.8h2.6v2.6h-2.6z"
      />
    </Svg>
  );
}

// Passphrase: a key whose bow holds the hidden word, starred out.
export function PassphraseIcon(props) {
  return (
    <Svg name="passphrase" {...props}>
      <rect {...tint} x="2.4" y="6.9" width="10.2" height="10.2" rx="1.5" />
      <rect x="2.4" y="6.9" width="10.2" height="10.2" rx="1.5" />
      <path d="M13.5 12h8M17.6 12.9v2.6M21.1 12.9v1.6" />
      <path className="si-px" {...px} d="M4.3 11.2h1.6v1.6H4.3zM6.7 11.2h1.6v1.6H6.7zM9.1 11.2h1.6v1.6H9.1z" />
    </Svg>
  );
}

// Section accents. Labs and Dice keep theirs in src/lib/labs.js; the rest are the colours the site already used.
export const LITERATURE_COLOR = "#009DFF";
export const RESOURCES_COLOR = "#FF8C00";
export const VIDEO_ESSAYS_COLOR = "#FACC15";
export const QUANTUM_COLOR = "#EC4899";
export const PASSPHRASE_COLOR = "#16A34A";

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
  // the two tools inside Dice / Passphrase
  diceRolls: { Icon: DiceIcon, color: DICE_COLOR, label: "Dice Rolls", path: "/dice-entropy" },
  passphrase: { Icon: PassphraseIcon, color: PASSPHRASE_COLOR, label: "Passphrase", path: "/passphrase" },
};

export function SectionIcon({ name, color, ...props }) {
  const entry = SECTION_ICONS[name];
  if (!entry) return null;
  return <entry.Icon color={color === undefined ? entry.color : color || undefined} {...props} />;
}
