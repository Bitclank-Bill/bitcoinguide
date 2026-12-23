// The dice guide's words, used by both the page (src/pages/DiceEntropy.jsx) and the printable PDF
// (pdf-guides/generateDiceEntropyPdf.mjs), so the two always give the same advice. People make wallets that hold real
// money from this: check every change against the source beside it. Marks: **bold**, `code`, [label](address).
//
// Checked 23 Dec 2026 against:
//   the tool itself, v0.5.6, opened offline with made-up rolls  https://iancoleman.io/bip39/
//   its release: bip39-standalone.html is the same file, and signature.txt.asc lists the same SHA-256
//     https://github.com/iancoleman/bip39/releases/latest
//   SeedSigner: Base 10, never Dice [1-6]; 99 rolls = 24 words, 50 = 12; the BIP84 tab
//     https://github.com/SeedSigner/seedsigner/blob/dev/docs/dice_verification.md
//   COLDCARD: rolls hashed as typed; 50 and 99 rolls; the 123456 example  https://coldcard.com/docs/verifying-dice-roll-math/
//   EntropyLab: its "Base 10 [1-6]" method, "matching the method used by COLDCARD and SeedSigner"  https://entropylab.online/

export const WARNING = {
  title: "Critical Warning — Read Before Using",
  text: "Any seed phrase created with this tool **while online must never be used for an actual wallet**. Download the tool first, go offline, and only then open it and enter your rolls.",
};

export const INTRO =
  "The Ian Coleman BIP39 tool is the most widely trusted open-source mnemonic converter in Bitcoin. By supplying your own physical dice rolls as entropy, you can prove to yourself that your seed phrase was generated with true randomness — not an algorithm you can't inspect.";

export const STEPS = [
  { text: "Download the tool, and type nothing into it yet. Get the file `bip39-standalone.html` from its [latest GitHub release](https://github.com/iancoleman/bip39/releases/latest). Or open [iancoleman.io/bip39](https://iancoleman.io/bip39/) and save the page as a file." },
  { text: "**Go offline.** Copy the file to a USB stick and move it to a computer with Wi-Fi off and no network cable. Best is one that will never go online again, or one started fresh from Tails." },
  { text: "Open the saved file in a browser on that offline computer." },
  { text: "Check the box labeled **Show entropy details**. An **Entropy** section appears on the page." },
  {
    text: "In the Entropy section:",
    sub: [
      "Type your dice rolls into the **Entropy** box, in the order you rolled them.",
      "Under **Valid entropy values include**, choose **Base 10 [0-9]**, not Dice [1-6].",
      "Set **Mnemonic Length** to **24 Words** for 99 rolls, or **12 Words** for 50 rolls. Don't leave it on Use Raw Entropy.",
    ],
  },
  { text: "Your seed phrase appears in the **BIP39 Mnemonic** box." },
];

export const WHY_BASE_10 =
  "**Why Base 10?** It hashes the digits exactly as you rolled them, the same way SeedSigner and COLDCARD's Dice Rolls Only seed do. The same rolls then give the same seed on each. Dice [1-6] turns every 6 into a 0 first, so it gives a different seed. EntropyLab can match too: choose its Base 10 [1-6] method.";

// Rolls 123456 and their 24 words are COLDCARD's own published example. worker/test/seed-guides.test.mjs works them out again.
export const EXAMPLE = {
  title: "Check your settings first — never use this example",
  rolls: "123456",
  words: "mirror reject rookie talk pudding throw happy era myth already payment own sentence push head sting video explain letter bomb casual hotel rather garment",
  before: "Before your real rolls, enter these made-up ones with Base 10 [0-9] and 24 Words:",
  middle: "The tool should show these words, which COLDCARD also prints in its [own guide](https://coldcard.com/docs/verifying-dice-roll-math/):",
  after: "If you see other words, a setting is wrong. The tool also warns that the mnemonic looks more secure than it is. That's right: six rolls are far too few. **Never use these rolls or words for a wallet.** They are public, so anyone could take the money. Clear the box before you enter your own rolls.",
};

export const NOTES = [
  "Use only the digits 1–6. The tool ignores spaces between them.",
  "Roll 99 times for 24 words, or 50 times for 12 words.",
  "To check on a second device, enter the same rolls in the same order. One roll more or less gives a different seed.",
  "Anyone who has your rolls can make your seed. Never photograph them, save them on a device, or type them into a computer that goes online.",
  "Never share the resulting seed phrase or the entropy you entered with anyone.",
];

// From COLDCARD's status page, https://coldcard.com/security/status (marked verified 28 Nov 2026), its migration guide,
// https://coldcard.com/security/migrate, and the advisory they point to. Read 23 Dec 2026. Reread them before changing a word.
export const COLDCARD = {
  title: "COLDCARD owners — check when your seed was made",
  text: [
    "COLDCARD says seeds generated on its older firmware are weaker than they should be, and that funds have been stolen. Affected: Mk2 and Mk3 on 4.0.1 to 4.1.9, Mk4 and Mk5 before 5.6.0, and Q before 1.5.0Q. On Edge firmware: Mk4 and Mk5 before 6.6.0X, and Q before 6.6.0QX.",
    "Updating the firmware doesn't repair a seed you already have. A strong passphrase helps, but doesn't repair it either. COLDCARD's advice is to make a new seed on fixed firmware and move your bitcoin to it, testing with a small amount first.",
    "Its one exception: you entered at least 50 fair, independent rolls with Add Dice Rolls, kept them private and unrecorded, and used the final words shown afterwards. If you aren't sure, COLDCARD says to move.",
    "A seed made safely elsewhere isn't weakened by importing it into a COLDCARD.",
  ],
  links: [
    { label: "COLDCARD security status", href: "https://coldcard.com/security/status" },
    { label: "Step-by-step migration guide", href: "https://coldcard.com/security/migrate" },
  ],
  read: "Read on COLDCARD's own pages on 23 December 2026. They may have changed since, so check there first.",
};

export const REMINDER = {
  title: "Security Reminder",
  text: "Generating a seed with your own dice is excellent for verifiable randomness, but the conversion must still be done on a trusted, preferably air-gapped machine. Always verify the resulting words on a second independent tool or hardware wallet before sending funds.",
};

export const RECORD = {
  title: "Record the Critical Information (While Still Offline)",
  intro: "From the tool, carefully write down (or stamp on metal later):",
  items: [
    "The **24-word BIP39 Mnemonic** (this is your seed phrase — the most important thing)",
    'Any **BIP39 Passphrase** you added (the optional "25th word")',
    "The first 2–3 receiving addresses. First choose the **BIP84** tab under **Derivation Path**: the tool opens on BIP44, whose addresses start with `1`. The BIP84 ones start with `bc1q` (path `m/84'/0'/0'`, Native Segwit), like Sparrow's",
    "Optionally: the **BIP32 Root Key (xprv)** — but you normally only need the mnemonic",
  ],
  after: "Do not leave the seed or entropy on the computer longer than necessary. Clear the page / close the browser after recording.",
};

export const VERIFY = {
  title: "Verify the Seed",
  items: [
    "Confirm the tool shows a valid mnemonic (no error about checksum).",
    "Note the first receiving address. You will check this matches later when you restore the wallet.",
    "Strongly recommended: verify the same seed on a second independent tool or hardware wallet before putting real funds on it.",
  ],
};

export const SPARROW = {
  title: "Import into Sparrow Wallet",
  intro: "**Only on a computer that is offline and stays offline.** Never type your seed into a computer that goes online. There, use a watch-only wallet instead (see step 4).",
  items: [
    { text: "Open Sparrow Wallet." },
    { text: "Go to **File → New Wallet**." },
    { text: "Give the wallet a name and click **Create**." },
    {
      text: "On the Settings screen:",
      sub: [
        "**Policy Type:** Single Signature (default)",
        "**Script Type:** Native Segwit (P2WPKH) — this is the modern recommended choice (addresses start with `bc1q…`). (You can also choose Nested Segwit or Taproot if you have a specific reason.)",
      ],
    },
    { text: "Under Keystores, click **New or Imported Software Wallet**." },
    { text: "Select **Mnemonic Words (BIP39)**." },
    { text: "Choose **Enter 24 Words**." },
    { text: "Carefully type (or paste if you are on a trusted offline machine) your 24-word seed phrase in the correct order." },
    { text: "If you used a BIP39 passphrase, check the box and enter it carefully (it is case-sensitive)." },
    { text: "Click **Create Keystore**." },
    { text: "Click **Import Keystore**." },
    { text: "Click **Apply**." },
    { text: "Set a strong wallet password if prompted (this encrypts the wallet file on your computer — it is not the same as the BIP39 passphrase)." },
  ],
  checkTitle: "Verification Step",
  check: "Go to the **Receive** tab and check that the first address matches the one you noted from the tool's BIP84 tab. If it matches, the import was successful. If the tool's address starts with `1`, you are still on its BIP44 tab.",
};

export const HARDWARE = {
  title: "Restore on a Hardware Wallet (Recommended for Long-Term Storage)",
  intro: "Most hardware wallets support BIP39 seed restore:",
  items: [
    '**Coldcard:** Use the "Import Existing" / restore seed flow and enter the 24 words (and passphrase if used).',
    '**Trezor / Ledger / BitBox / Foundation Passport / Jade / etc.:** During setup or recovery, choose "Restore wallet" / "Recover from seed" and enter the words.',
  ],
  after: "After restoring on the hardware wallet, always verify the first receiving address matches what you recorded from the Ian Coleman tool.",
  best: "**Best practice:** Many people generate the seed offline (as you did), then restore it directly onto a hardware wallet and never put the seed into Sparrow (or any software wallet) if the amounts are significant. Sparrow can still be used later as a watch-only wallet by importing the xpub.",
};

export const FINAL = {
  title: "Final Security Steps",
  items: [
    "Transfer the seed to a metal backup (steel plate, Capsule, etc.) and destroy any paper notes.",
    "Test the wallet with a small amount of bitcoin first.",
    "Only after successful receive + send of a small test amount should you move larger funds.",
    "Never enter the seed phrase on an internet-connected device if it will hold meaningful funds.",
    "Consider adding a strong BIP39 [passphrase](/passphrase) for extra protection (just never lose it).",
  ],
};
