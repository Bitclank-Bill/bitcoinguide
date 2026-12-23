// Writes src/content/museum.json from the Genesis Museum's own room file in the Ooga Booga Land code, so the page's
// words are the museum's words: node scripts/museum-exhibits.mjs <path to timechain-room-genesis.js>
import { readFileSync, writeFileSync } from "node:fs";
import vm from "node:vm";

const lines = readFileSync(process.argv[2], "utf8").split("\n");
const block = (start, end) => {
  const a = lines.findIndex((l) => l.startsWith(start));
  if (a < 0) throw new Error(`"${start.trim()}" is not in the room file any more`);
  const b = lines.findIndex((l, i) => i > a && l === end);
  return lines.slice(a, b + 1).join("\n");
};
const { EXHIBITS } = vm.runInNewContext(`(()=>{${block("  const SRC = {", "  };")}\n${block("  const EXHIBITS = [", "  ];")}\nreturn { EXHIBITS }})()`);

// The plaques are in capitals; these are the same titles for a list.
const TITLES = {
  tcpip: "Packets", dh: "Public keys", rsa: "Signatures", merkle: "Merkle trees", byzantine: "Byzantine generals", chaum: "Blind signatures",
  ecc: "Elliptic curves", may88: "Crypto anarchy", digicash: "DigiCash", timestamp: "Time-stamping", pgp: "PGP", cypherpunks: "Cypherpunks",
  hughes93: "The manifesto", cybercash: "CyberCash", cyphernomicon: "The FAQ", mint: "How to make a mint", egold: "e-gold", hashcash: "Hashcash",
  szabo97: "Smart contracts", titles: "Property titles", bmoney: "b-money", keiser: "Virtual specialist", dotcom: "Web points", games: "Game gold",
  bittorrent: "BitTorrent", dht: "Hash tables", rpow: "RPOW", bitgold: "Bit gold", lr: "Liberty Reserve", satoshi: "Satoshi Nakamoto",
  whitepaper: "The whitepaper", genesis: "Block 0",
};
const ERAS = [
  { title: "Keys, hashes and packets", years: "1974 to 1985", color: "#22D3EE", from: 1974 },
  { title: "Cypherpunks and first digital cash", years: "1988 to 1994", color: "#A78BFA", from: 1986 },
  { title: "Work, contracts and online money", years: "1996 to 1999", color: "#FF8C00", from: 1995.5 },
  { title: "Online worlds and peer to peer", years: "1998 to 2006", color: "#EC4899", from: 2000 },
  { title: "Bitcoin", years: "2008 and 2009", color: "#F7931A", from: 2007.5 },
];
const when = (s) => s.toLowerCase().replace(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\b/g, (m) => m[0].toUpperCase() + m.slice(1));
// Source pages that have been taken down since (404 on 23 Dec 2026); each exhibit has another source.
const GONE = ["https://www.justice.gov/opa/pr/manhattan-us-attorney-announces-charges-against-liberty-reserve-one-world-s-largest-digital"];
const missing = EXHIBITS.filter((e) => !TITLES[e.key]).map((e) => e.key);
if (missing.length) throw new Error(`New exhibits need a title here: ${missing}`);

const eras = ERAS.map((era, i) => ({
  title: era.title, years: era.years, color: era.color,
  exhibits: EXHIBITS.filter((e) => e.year >= era.from && !(ERAS[i + 1] && e.year >= ERAS[i + 1].from)).map((e) => ({
    key: e.key, title: TITLES[e.key], name: e.name, when: when(e.when), line: e.line, about: e.about, gave: e.gave, missing: e.missing,
    link: e.link, ...(e.ref ? { ref: e.ref } : {}), sources: e.sources.filter((s) => !GONE.includes(s.href)).map(({ href, label }) => ({ href, label })),
  })),
}));
const n = eras.reduce((s, e) => s + e.exhibits.length, 0);
if (n !== EXHIBITS.length) throw new Error(`${n} of ${EXHIBITS.length} exhibits placed`);
writeFileSync(new URL("../src/content/museum.json", import.meta.url), JSON.stringify({ eras }, null, 1) + "\n");
console.log(`${n} exhibits: ${eras.map((e) => `${e.title} ${e.exhibits.length}`).join(", ")}`);
