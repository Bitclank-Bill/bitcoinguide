import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { EXAMPLE as PASS, STRENGTH } from "../../src/content/passphrase.js";
import * as dice from "../../src/content/dice.js";
import generateDicePdf, { plain } from "../../pdf-guides/generateDiceEntropyPdf.mjs";

// People follow these pages to make wallets that hold real money, so every worked example is checked against the real lists
// (worker/test/fixtures/SOURCES.txt), never typed in on trust.
const read = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const EFF = new Map(read("fixtures/eff_large_wordlist.txt").trim().split("\n").map((l) => l.trim().split(/\s+/)));
const BIP39 = read("fixtures/bip39_english.txt").trim().split("\n");

/** Rolls to words the way SeedSigner, COLDCARD's Dice Rolls Only and the tool's Base 10 do: SHA-256 of the digits, then BIP39. */
const seedOf = (rolls, words) => {
  const bytes = createHash("sha256").update(rolls).digest().subarray(0, (words / 3) * 4), sum = createHash("sha256").update(bytes).digest();
  const bits = [...bytes, sum[0]].map((b) => b.toString(2).padStart(8, "0")).join("");
  return Array.from({ length: words }, (_, i) => BIP39[parseInt(bits.slice(i * 11, i * 11 + 11), 2)]).join(" ");
};

test("passphrase: the lists are whole", () => {
  assert.equal(EFF.size, 7776);
  assert.equal(BIP39.length, 2048);
});

test("passphrase: every example roll is a real roll, and gives the word EFF's large list gives", () => {
  assert.equal(PASS.length, 5);
  for (const [rolls, word] of PASS) { assert.match(rolls, /^[1-6]{5}$/); assert.equal(EFF.get(rolls), word, rolls); }
});

test("passphrase: the page types no roll or strength figure of its own", () => {
  const page = read("../../src/pages/Passphrase.jsx");
  assert.deepEqual(page.replace(/11111 through 66666/, "").match(/\b[0-9]{5}\b/g), null);
  assert.doesNotMatch(page, /bits/);
  for (const [n, bits] of [[5, "64.6"], [6, "77.5"], [7, "90.5"]]) assert.ok(STRENGTH.includes(`${n} words ≈ ${bits} bits`), STRENGTH);
});

test("dice: our sums match SeedSigner's published 12 and 24 word examples", () => {
  assert.equal(seedOf("655152231316521321611331544441236164664431121534415633526456254462245546236542364246312613322234612", 24), "eyebrow obvious such suggest poet seven breeze blame virtual frown dynamic donor harsh pigeon express broccoli easy apology scatter force recipe shadow claim radio");
  assert.equal(seedOf("65515223131652132161133154444123616466443112153441", 12), "hole luggage safe present express tragic orbit shed switch metal identify path");
});

test("dice: the worked example is right, too short to be a wallet, and marked never to be used", () => {
  assert.equal(seedOf(dice.EXAMPLE.rolls, 24), dice.EXAMPLE.words);
  assert.ok(dice.EXAMPLE.rolls.length < 10);
  assert.match(dice.EXAMPLE.title, /never use/i);
  assert.match(dice.EXAMPLE.after, /Never use these rolls or words/);
});

test("dice: offline comes before the tool is opened, and Base 10 is the setting", () => {
  const at = (re) => dice.STEPS.findIndex((s) => re.test([s.text, ...(s.sub || [])].join(" ")));
  assert.ok(at(/Go offline/) > at(/Download the tool/) && at(/Go offline/) < at(/Open the saved file/) && at(/Open the saved file/) < at(/Type your dice rolls/));
  assert.match(dice.STEPS[at(/Type your dice rolls/)].sub.join(" "), /choose \*\*Base 10 \[0-9\]\*\*, not Dice/);
});

test("dice: the page and the PDF both show every word of the shared guide", async () => {
  const page = read("../../src/pages/DiceEntropy.jsx"), pdf = read("../../pdf-guides/generateDiceEntropyPdf.mjs");
  for (const name of Object.keys(dice)) for (const src of [page, pdf]) assert.match(src.slice(src.indexOf("export default")), new RegExp(`\\b${name}\\b`), name);
  let file;
  const res = await generateDicePdf({ site: { save: async (x) => { file = x.file; return { file_url: "x" }; } } });
  assert.equal(res.status, 200);
  assert.ok(file.size > 5000);
  // The PDF's font has only the Windows Latin letters: anything else would print as the wrong sign.
  const strings = (v) => (typeof v === "string" ? [v] : v && typeof v === "object" ? Object.values(v).flatMap(strings) : []);
  for (const s of strings({ ...dice })) assert.doesNotMatch(plain(s), /[^\x20-\xff–—‘’“”•…]/, s);
});

test("guides: nothing the review found wrong comes back", () => {
  const files = ["src/content", "src/pages", "src/components", "pdf-guides"].flatMap((d) => readdirSync(new URL(`../../${d}`, import.meta.url), { recursive: true }).filter((f) => /\.(jsx?|mjs|json)$/.test(f)).map((f) => `${d}/${f}`));
  assert.ok(files.length > 50);
  const all = files.map((f) => [f, read(`../../${f}`)]);
  for (const bad of [/stumper/, /paper can survive a fire/, /no direct USB/i, /Creator of LNbits/i, /Debian netinst ISO/, /19\.7 million/, /240,670/, /https:\/\/tr\.ee\//, /ugc\.production\.linktr\.ee/, /[?&](s|si|a|igsh|fbclid|utm_\w+)=[^"&]*"/])
    assert.deepEqual(all.filter(([, t]) => bad.test(t)).map(([f]) => f), [], String(bad));
});
