// Everything the Quantum page says, kept apart from how it looks (src/pages/Quantum.jsx and src/components/quantum/).
//
// To change the page later:
//   - the date at the top: UPDATED
//   - a fact: edit its `text`; `src` lists the sources beside it, by their short names in SOURCES
//   - a source: edit it once in SOURCES; every place that uses it follows, the list at the bottom included
//   - a new event: add an entry to NEWS, newest last
// `npm test` checks that every source named here exists and that every source listed is used.
//
// Names are used for contested points. Nothing here is advice about buying, selling or which wallet to use.

export const UPDATED = "22 December 2026";

// group: which heading it goes under in the Sources list. label: what the reader sees.
export const SOURCES = {
  // The proposals
  waystone: { group: "proposals", label: "Waystone, opening post", by: "Pieter Wuille, Delving Bitcoin, 17 Dec 2026", url: "https://delvingbitcoin.org/t/waystone-bitcoin-cryptography-upgrade-proposal/3789" },
  hashstone: { group: "proposals", label: "Hashstone, opening post", by: "James O'Beirne, Delving Bitcoin, 19 Dec 2026", url: "https://delvingbitcoin.org/t/hashstone-hashcover-p-521/3835" },
  hashstoneSite: { group: "proposals", label: "hashstone.org", by: "Hashstone's own site", url: "https://hashstone.org" },
  design: { group: "proposals", label: "Design for a Bitcoin cryptography upgrade", by: "Antoine Poinsot and others, Delving Bitcoin, 7 Dec 2026", url: "https://delvingbitcoin.org/t/design-for-a-bitcoin-cryptography-upgrade/3338" },
  hashcover: { group: "proposals", label: "Hashcover, opening post", by: "James O'Beirne, Delving Bitcoin, 11 Dec 2026", url: "https://delvingbitcoin.org/t/hashcover-safeguard-ecc-break-with-mimimal-change/3559" },
  bip360: { group: "proposals", label: "BIP 360: Pay-to-Merkle-Root", by: "Beast, Heilman, Foxen Duke. Draft", url: "https://bips.dev/360/" },
  bip363: { group: "proposals", label: "BIP 363: SHRINCS, pull request", by: "bitcoin/bips #2407. Open, not merged", url: "https://github.com/bitcoin/bips/pull/2407" },
  shrincs: { group: "proposals", label: "SHRINCS specification, v0.2.0", by: "conduition, Heilman, Kudinov, Kurbatov, Nick, remix7531. Draft", url: "https://github.com/SHRINCS/shrincs-bip/blob/72c56c18557e030ac49fe7ade8ba054685540d03/SHRINCS.md" },
  bip361: { group: "proposals", label: "BIP 361: legacy signature sunset", by: "Jameson Lopp and others. Draft", url: "https://github.com/bitcoin/bips/blob/master/bip-0361.mediawiki" },

  // The debate
  wuilleScale: { group: "debate", label: "Wuille on confidence at scale", by: "Delving Bitcoin, 18 Dec 2026", url: "https://delvingbitcoin.org/t/waystone-bitcoin-cryptography-upgrade-proposal/3789/66" },
  wuilleRemove: { group: "debate", label: "Wuille on removing options", by: "Delving Bitcoin, 22 Dec 2026", url: "https://delvingbitcoin.org/t/hashstone-hashcover-p-521/3835/112" },
  wuilleNotPq: { group: "debate", label: "Wuille on what Waystone is for", by: "Delving Bitcoin, 19 Dec 2026", url: "https://delvingbitcoin.org/t/waystone-bitcoin-cryptography-upgrade-proposal/3789/113" },
  coralloKeys: { group: "debate", label: "Corallo on shared public keys", by: "Matt Corallo, Delving Bitcoin, 19 Dec 2026", url: "https://delvingbitcoin.org/t/hashstone-hashcover-p-521/3835/5" },
  coralloScope: { group: "debate", label: "Corallo on what neither proposal does", by: "Matt Corallo, Delving Bitcoin, 19 Dec 2026", url: "https://delvingbitcoin.org/t/hashstone-hashcover-p-521/3835/7" },
  obeirneWallets: { group: "debate", label: "O'Beirne on addresses and wallets", by: "Delving Bitcoin, 21 Dec 2026", url: "https://delvingbitcoin.org/t/hashstone-hashcover-p-521/3835/43" },
  obeirneOpcode: { group: "debate", label: "O'Beirne on the SHRINCS opcode", by: "Delving Bitcoin, 22 Dec 2026", url: "https://delvingbitcoin.org/t/hashstone-hashcover-p-521/3835/206" },
  obeirneRisk: { group: "debate", label: "O'Beirne on unconfirmed payments", by: "Delving Bitcoin, 22 Dec 2026", url: "https://delvingbitcoin.org/t/hashstone-hashcover-p-521/3835/224" },
  towns: { group: "debate", label: "Towns on wallet standards", by: "Anthony Towns, Delving Bitcoin, 22 Dec 2026", url: "https://delvingbitcoin.org/t/waystone-bitcoin-cryptography-upgrade-proposal/3789/143" },
  morehouse: { group: "debate", label: "Morehouse, a middle position", by: "Matt Morehouse, Delving Bitcoin, 22 Dec 2026", url: "https://delvingbitcoin.org/t/hashstone-hashcover-p-521/3835/219" },
  nunchuk: { group: "debate", label: "Nunchuk's fee estimates", by: "A wallet maker's mock-up, Delving Bitcoin, 22 Dec 2026", url: "https://delvingbitcoin.org/t/hashstone-hashcover-p-521/3835/178" },
  ruffing: { group: "debate", label: "Tim Ruffing's case for moving quickly", by: "Delving Bitcoin, 12 Dec 2026", url: "https://delvingbitcoin.org/t/why-bitcoin-needs-to-move-off-secp256k1-quickly/3588" },
  theblock: { group: "debate", label: "The Block, 20 Dec", by: "Developers clash over Hashstone and Waystone", url: "https://www.theblock.co/news/ecosystems/2026-12-20-bitcoin-developers-clash-over-hashstone-quantum-upgrade-as-waystone-co-author-warns-of-systemic-risk-456236" },

  // This month's news
  whitehouse: { group: "news", label: "US joint statement (PDF)", by: "ONCD, NSA and CISA, 2 Dec 2026", url: "https://www.whitehouse.gov/wp-content/uploads/2026/12/Encryption-Statement.pdf" },
  mozilla: { group: "news", label: "Mozilla on the post-quantum transition", by: "Mozilla", url: "https://blog.mozilla.org/en/mozilla/post-quantum-transition/" },
  devs: { group: "news", label: "Developers' joint statement", by: "Nine Bitcoin developers, 3 Dec 2026", url: "https://delvingbitcoin.org/t/joint-statement-on-post-quantum-signature-prioritization/3166" },
  labs: { group: "news", label: "AI labs' joint statement", by: "Anthropic and OpenAI, 5 Dec 2026", url: "https://www.anthropic.com/news/joint-statement-cryptography" },
  zhang: { group: "news", label: "Zhang's elliptic-curve paper", by: "Kaiyi Zhang, Hexagon, 15 Dec 2026. Awaiting human review", url: "https://hexagonmath.org/2612.02490v1" },
  aaronson: { group: "news", label: "Aaronson on Zhang's paper", by: "Scott Aaronson's blog, Dec 2026", url: "https://scottaaronson.blog/?p=10496" },

  // The threat, the machines and the forecasts
  chaincode: { group: "threat", label: "Chaincode Labs report (PDF)", by: "Bitcoin and quantum computing, May 2025", url: "https://chaincode.com/bitcoin-post-quantum.pdf" },
  google: { group: "threat", label: "Resource estimates for Bitcoin's curve", by: "Babbush, Gidney, Boneh and others, arXiv, Mar 2026", url: "https://arxiv.org/abs/2603.28846" },
  fleet: { group: "threat", label: "Spreading the attack over many machines", by: "Khattar, Gidney and others, arXiv, Dec 2026", url: "https://arxiv.org/abs/2612.13694" },
  ionq: { group: "threat", label: "IonQ's 20,000-qubit estimate", by: "Company press release, 8 Sep 2026", url: "https://thequantuminsider.com/2026/09/08/ionq-estimates-20000-qubit-ma" },
  horizon: { group: "threat", label: "Quantum Horizon", by: "arXiv preprint, Jun 2026", url: "https://arxiv.org/html/2606.14484v1" },
  gri: { group: "threat", label: "The 2025 expert survey, explained", by: "PostQuantum.com, on the Global Risk Institute's report", url: "https://postquantum.com/security-pqc/quantum-threat-timeline-report-2025/" },
  back: { group: "threat", label: "Adam Back: decades away", by: "Bitcoin Magazine, 8 Apr 2026", url: "https://bitcoinmagazine.com/news/adam-back-says-quantum-threat-to-bitcoin" },
  kalai: { group: "threat", label: "The sceptics' case", by: "Gil Kalai's blog, Feb 2025", url: "https://gilkalai.wordpress.com/2025/02/17/robert-alicki-michel-dyakonov-leonid-levin-oded-goldreich-and-others-a-summary-of-some-skeptical-views-on-quantum-computing/" },
  roetteler: { group: "threat", label: "Quantum cost by curve size", by: "Roetteler and others, 2017", url: "https://eprint.iacr.org/2017/598" },
  glassnode: { group: "threat", label: "Crypto Times on Glassnode data", by: "Exposed supply falls to 5.61M BTC, 21 Dec 2026", url: "https://www.cryptotimes.io/2026/12/21/quantum-exposed-bitcoin-supply-drops-to-5-61m-btc-after-record-decline/" },
  binance: { group: "threat", label: "Crypto Times on Binance Research", by: "7.12M BTC with exposed keys, 11 Dec 2026", url: "https://www.cryptotimes.io/2026/12/11/binance-finds-7-12m-btc-with-exposed-public-keys-as-quantum-fears-drive-bitcoin-sell-off/" },

  // Signature standards
  bip340: { group: "standards", label: "BIP 340: Schnorr signatures", by: "Bitcoin's current scheme", url: "https://github.com/bitcoin/bips/blob/master/bip-0340.mediawiki" },
  fips204: { group: "standards", label: "FIPS 204: ML-DSA (PDF)", by: "NIST, Table 2", url: "https://nvlpubs.nist.gov/nistpubs/fips/nist.fips.204.pdf" },
  fips205: { group: "standards", label: "FIPS 205: SLH-DSA (PDF)", by: "NIST, Table 2", url: "https://nvlpubs.nist.gov/nistpubs/fips/nist.fips.205.pdf" },

  // Staying safe
  ledger: { group: "safety", label: "Ledger's scam notice", by: "Current phishing campaigns", url: "https://www.ledger.com/phishing-campaigns-status" },
  upbit: { group: "safety", label: "Upbit warns of quantum wallet scams", by: "Blockonomi, Dec 2026", url: "https://blockonomi.com/upbit-warns-of-quantum-wallet-scams-after-moving-bitcoin-to-new-cold-wallets/" },
};

export const SOURCE_GROUPS = [
  { key: "proposals", label: "The proposals" },
  { key: "debate", label: "The debate" },
  { key: "news", label: "This month's news" },
  { key: "threat", label: "The threat and the forecasts" },
  { key: "standards", label: "Signature standards" },
  { key: "safety", label: "Scams" },
];

// 1. The short version: always open at the top.
export const SHORT = [
  { lead: "Nothing is broken today.", text: "No quantum computer that could attack Bitcoin exists, and nobody has shown a broken Bitcoin key.", src: ["horizon", "devs"] },
  { lead: "Upgrades are being drafted.", text: "Two rival designs, Waystone and Hashstone, were posted this month.", src: ["waystone", "hashstone"] },
  { lead: "Nothing is decided or active.", text: "Neither has an activation date. Adoption is up to Bitcoin's users.", src: ["theblock", "devs"] },
  { lead: "There is nothing you must do.", text: "Neither design would force anyone to move coins. Be wary of anyone who says otherwise.", src: ["theblock", "upbit"] },
];

// The folding list. `answer` is the one line that shows while a section is closed.
export const SECTIONS = [
  { id: "how-an-attack-works", group: "Understand", title: "How an attack would work", answer: "It would work backwards, from a public key to its private key." },
  { id: "exposed-coins", group: "Understand", title: "Which coins are exposed", answer: "Those whose public key is already showing: roughly 28 to 35% of supply." },
  { id: "december-2026", group: "What's happening", title: "What happened this month", answer: "AI labs reported a maths weakness. It was mostly not about quantum computers." },
  { id: "building-blocks", group: "What's happening", title: "The building blocks", answer: "A new address type, a bigger curve, and a quantum-resistant signature." },
  { id: "waystone-vs-hashstone", group: "What's happening", title: "Waystone and Hashstone", answer: "Same parts. One disagreement: may today's keys be used alone in the new address?" },
  { id: "how-far-off", group: "Look ahead", title: "How far off is it?", answer: "Experts say anything from the early 2030s to never." },
  { id: "what-you-can-do", group: "Look ahead", title: "What you can do now", answer: "Good habits, no rush, and never your seed phrase." },
  { id: "sources", group: "Look ahead", title: "Sources", answer: "Everything this page relies on, grouped." },
];

// 2. How an attack would work.
export const ATTACK = {
  intro: { text: "Your wallet makes a public key from your private key, and an address from the public key. Going forward is easy. Going back is meant to be impossible.", src: ["chaincode"] },
  steps: [
    { name: "Private key", note: "Secret. Spends your coins." },
    { name: "Public key", note: "Proves a payment is yours." },
    { name: "Address", note: "What you share to get paid." },
  ],
  back: [
    { breakable: true, label: "Quantum could go back", note: "A large enough machine could work out the private key." },
    { breakable: false, label: "Still holds", note: "Most addresses are a hash of the key. Quantum weakens hashes but doesn't break them." },
  ],
  backSrc: ["chaincode", "bip360"],
  windowsIntro: "So what matters is how long a public key is in view.",
  windows: [
    { name: "At rest", time: "Years", width: 100, text: "The key is already on the blockchain while the coins sit still. An attacker can take their time. These would be the first targets.", src: ["bip360"] },
    { name: "While a payment waits", time: "Around 10 minutes", width: 9, text: "Spending shows the key until the payment confirms. An attacker would need a much faster machine. Good habits can't remove this one.", src: ["bip360", "chaincode"] },
  ],
  mining: { text: "Mining and past payments are a different matter. The hashing they rest on is expected to hold, and Bitcoin's history is public already, so there is nothing to decrypt.", src: ["chaincode"] },
};

// 3. Which coins are exposed.
export const EXPOSED = {
  types: [
    { prefix: "No address", name: "The earliest coins (P2PK)", showing: true, note: "The public key itself is on the blockchain. Includes the coins thought to be Satoshi's." },
    { prefix: "bc1p…", name: "Taproot", showing: true, note: "The address holds a public key." },
    { prefix: "bc1q…", name: "SegWit", showing: false, note: "Hidden until you first spend from it." },
    { prefix: "3…", name: "Script addresses", showing: false, note: "Hidden until you first spend from it." },
    { prefix: "1…", name: "Legacy", showing: false, note: "Hidden until you first spend from it." },
    { prefix: "bc1z…", name: "Proposed new type (P2MR)", showing: false, draft: true, note: "Hidden until you first spend from it. Not usable on Bitcoin today." },
  ],
  typesSrc: ["bip360"],
  reuse: { text: "Spending shows the key for good. If you then receive to the same address again, those coins sit with their key in view.", src: ["chaincode"] },
  // percentages of supply, for the bar
  low: 27.9,
  high: 35.4,
  barNote: "The paler part is the gap between two recent estimates.",
  estimates: [
    { btc: "7.12M BTC", share: "35.4%", who: "Binance Research", when: "10 Nov 2026", src: ["binance"] },
    { btc: "5.61M BTC", share: "27.9%", who: "Glassnode", when: "20 Dec 2026", src: ["glassnode"] },
  ],
  estimateNote: { text: "These are estimates from different counters on different dates. Glassnode says its own figure fell by a record 1.56M BTC in 30 days as exchanges moved coins to fresh addresses.", src: ["glassnode"] },
  split: { text: "Of Glassnode's 5.61M, about 3.75M is exposed by habits such as address reuse, which owners can fix. About 1.86M is exposed by design, including roughly 1.1M attributed to Satoshi.", src: ["glassnode"] },
};

// 4. This month's news. Newest last. `big` marks the ones that matter most.
export const NEWS_LEAD = {
  title: "The scare was mostly not about quantum computers",
  text: "It was about a claimed weakness that ordinary computers could use, found with the help of AI. The labs have kept the details private.",
  src: ["labs", "mozilla", "ruffing"],
  points: [
    { text: "Neither lab said whether its findings apply to Bitcoin's signatures.", src: ["theblock", "labs"] },
    { text: "No break of a Bitcoin key has been shown in public. Developers on both sides say they know of no concrete attack.", src: ["devs", "hashstoneSite"] },
    { text: "That silence isn't an all-clear. Cryptographer Tim Ruffing argues Bitcoin's curve is probably affected and that waiting for proof is the bigger risk.", src: ["ruffing"] },
  ],
};
export const NEWS = [
  { date: "2 Dec", title: "US agencies speak up", text: "They say AI companies found weaknesses in some cryptography in use today, and that this is not an immediate and widespread threat. No algorithm is named.", src: ["whitehouse"] },
  { date: "3 Dec", title: "Nine Bitcoin developers respond", big: true, text: "They call post-quantum signatures “our top priority” and aim to draft proposals by the end of January 2027. They sign as individuals and know of no concrete attack. January is a goal for drafts, not for an upgrade.", src: ["devs"] },
  { date: "5 Dec", title: "The AI labs confirm it", text: "Anthropic and OpenAI say they separately found weaknesses in some of the cryptography that protects the internet. They say NIST's post-quantum standards are not affected, and they withhold their methods.", src: ["labs"] },
  { date: "7 Dec", title: "The first design, and press reports", text: "Ten developers post a first design. The New York Times, citing unnamed sources, reports that the weakness is in elliptic curves, the family Bitcoin's signatures belong to. Neither lab has confirmed that.", src: ["design", "ruffing"] },
  { date: "11 Dec", title: "Hashcover", text: "James O'Beirne posts a smaller alternative: the new address type and SHRINCS, with little else changed.", src: ["hashcover"] },
  { date: "15 Dec", title: "A public paper, and a number for SHRINCS", text: "Kaiyi Zhang posts a mostly AI-written method against elliptic curves. Its own notes said no human had yet checked and understood any part of it. At Bitcoin's key size he estimates it is slower than methods already known. The same day SHRINCS gets its number, BIP 363. A number is not approval.", src: ["zhang", "aaronson", "shrincs"] },
  { date: "17 Dec", title: "Waystone", big: true, text: "The first design comes back, revised and named. A feature that could have switched off the bigger curve after a proven break is dropped, after pushback.", src: ["waystone"] },
  { date: "19 Dec", title: "Hashstone", big: true, text: "Hashcover returns with the bigger curve added, as a rival to Waystone.", src: ["hashstone"] },
  { date: "22 Dec", title: "Where it stands", text: "Both threads are still busy. Hashstone's authors say they may change how SHRINCS signatures are checked. Neither design is final.", src: ["obeirneOpcode"] },
];

// 5. The building blocks.
export const BLOCKS = [
  {
    id: "p2mr",
    name: "P2MR",
    tag: "New address type, bc1z",
    line: "An address that hides its keys until you spend.",
    text: "It is like today's Taproot address without the public key in plain view. The address holds a fingerprint of a list of ways to spend. Only the way you use is ever shown.",
    src: ["bip360"],
    limit: { text: "On its own it is not quantum-safe. The key you use still shows while a payment waits, and reusing the address undoes the hiding.", src: ["bip360"] },
  },
  {
    id: "p-521",
    name: "P-521",
    tag: "Bigger curve",
    line: "The same kind of maths as today, with a much larger key.",
    text: "It is there in case ordinary computers get better at breaking today's smaller curve. It keeps signatures small and lets wallets keep working much as they do now.",
    src: ["design"],
    warning: "Not quantum-safe.",
    limit: { text: "A quantum computer that could break today's curve would need only about twice the logical qubits to break this one, by a 2017 formula (our arithmetic). It buys time, not safety.", src: ["roetteler", "theblock"] },
  },
  {
    id: "shrincs",
    name: "SHRINCS",
    tag: "Quantum-resistant signature",
    line: "One key, two ways to sign.",
    text: "It rests on hashing, which Bitcoin already relies on, rather than on curves. It is the only one of the three designed to resist quantum computers.",
    src: ["waystone", "shrincs"],
    limit: { text: "It is new. Its security proof is still a work in progress, and the pull request for BIP 363 is open, not merged.", src: ["shrincs", "bip363"] },
  },
];
export const TWO_WAYS = {
  title: "SHRINCS: one key, two ways to sign",
  ways: [
    { name: "Small", size: "548 to 4,615 bytes", needs: "Needs a counter", text: "Your wallet counts each signature and must never use a number twice. A repeat could let someone forge your signature." },
    { name: "Large", size: "5,777 bytes", needs: "Needs only the key", text: "Always works, even after you restore from a seed phrase, which can't remember the count. It takes more space." },
  ],
  src: ["shrincs"],
};
// Bytes. `from` is where a range starts. `safe`: designed to resist quantum computers.
export const SIZES = {
  title: "Signature size, drawn to scale",
  note: "Bytes per signature. A paler bar shows a range. The last two are there for comparison.",
  rows: [
    { name: "Schnorr", use: "Bitcoin today", bytes: 64, safe: false, src: ["bip340"] },
    { name: "P-521", use: "both proposals", bytes: 131, label: "about 131", safe: false, src: ["waystone"] },
    { name: "SHRINCS, small", use: "both proposals", from: 548, bytes: 4615, label: "548 to 4,615", safe: true, src: ["shrincs"] },
    { name: "SHRINCS, large", use: "both proposals", bytes: 5777, label: "5,777", safe: true, src: ["shrincs"] },
    { name: "ML-DSA-44", use: "US standard, in neither", bytes: 2420, label: "2,420", safe: true, src: ["fips204"] },
    { name: "SLH-DSA-128s", use: "US standard, in neither", bytes: 7856, label: "7,856", safe: true, src: ["fips205"] },
  ],
  why: { text: "Size matters because space in a block is limited, so bigger signatures cost more in fees. One wallet maker, Nunchuk, estimates about ten times the fee to use all three kinds of signature on every payment.", src: ["nunchuk"] },
};

// 6. Waystone and Hashstone.
export const COMPARE = {
  asOf: "As of 22 December 2026. Both are drafts and still changing.",
  same: { text: "Both use P2MR addresses, P-521 and SHRINCS. Both leave existing coins alone. In both, SHRINCS is optional, so a bc1z address would not by itself mean quantum-safe.", src: ["waystone", "hashstone", "theblock"] },
  // What a way of spending may rest on, inside the new address. `safe`: includes SHRINCS.
  options: [
    { name: "SHRINCS", safe: true, waystone: true, hashstone: true },
    { name: "P-521 + SHRINCS", safe: true, waystone: true, hashstone: true },
    { name: "P-521 alone", safe: false, waystone: true, hashstone: true },
    { name: "Today's key alone", safe: false, waystone: false, hashstone: true },
  ],
  optionsNote: "Today's key can also be added on top of any of the others, in both.",
  optionsSrc: ["waystone", "hashstone"],
  rows: [
    { label: "Posted", waystone: "17 Dec, by Pieter Wuille for a group of developers", hashstone: "19 Dec, by James O'Beirne", src: ["waystone", "hashstone"] },
    { label: "Aim", waystone: "Move Bitcoin's coins off today's curve", hashstone: "The smallest change that adds a way out", src: ["wuilleNotPq", "hashstone"] },
    { label: "Using several keys", waystone: "Built-in combined key types", hashstone: "Wallets combine separate checks", src: ["waystone", "hashstone"] },
    { label: "Checking SHRINCS", waystone: "Reuses the existing signature check", hashstone: "Announced a new opcode. On 22 Dec it was moving toward reusing the existing check", src: ["waystone", "obeirneOpcode"] },
    { label: "Activation date", waystone: "None", hashstone: "None", src: ["theblock"] },
  ],
  question: "Should the new address let you spend with today's key alone?",
  sides: [
    {
      name: "No",
      who: "Waystone's side",
      points: [
        { text: "It is about trust in Bitcoin as a whole. If most people move but keep using today's keys and reusing addresses, one bad break still shakes everyone, says Wuille.", src: ["wuilleScale"] },
        { text: "You can't count on keys staying hidden. Hardware wallets, shared wallets and Lightning pass public keys around all the time, says Matt Corallo.", src: ["coralloKeys"] },
        { text: "An option can be added later. Taking away one that people use would mean taking coins, says Wuille.", src: ["wuilleRemove"] },
      ],
    },
    {
      name: "Yes",
      who: "Hashstone's side",
      points: [
        { text: "It should be the user's choice. If you don't reuse addresses, you get today's low fees plus a hidden backup, says O'Beirne.", src: ["hashstone"] },
        { text: "An address can't prove a wallet is safe. People should judge the wallet, not trust a bc1z label, says O'Beirne.", src: ["obeirneWallets"] },
        { text: "Good practice can live in wallet standards instead of Bitcoin's rules, suggests Anthony Towns.", src: ["towns"] },
      ],
    },
  ],
  between: { text: "Some sit in between. Matt Morehouse backs Hashstone, but says it oversells keeping keys private and wants today's-key-only spending kept as an advanced, non-default option.", src: ["morehouse"] },
  granted: { text: "Each side grants a limit. Corallo says neither proposal makes Bitcoin quantum-proof. O'Beirne accepts that a payment made with today's key could be attacked while it waits, and calls the risk very small.", src: ["coralloScope", "obeirneRisk"] },
  old: { text: "What about old coins that never move? Neither design settles that. A separate draft, BIP 361, would phase out old signatures over about five years after activation. It is not adopted.", src: ["design", "bip361"] },
};

// 7. How far off.
export const FAR = {
  title: "Physical qubits, drawn to scale",
  rows: [
    { name: "Largest machines today", value: 1200, label: "about 1,000 to 1,200", now: true, src: ["horizon"] },
    { name: "A slow attack: 26 days per try", value: 20000, label: "about 20,000", note: "IonQ's own estimate", src: ["ionq"] },
    { name: "A fast attack: minutes", value: 500000, label: "under 500,000", note: "Google-led paper", src: ["google"] },
  ],
  note: { text: "The last two are designs on paper. Nobody has built them. Counting qubits also flatters today's machines: an attack needs fault-tolerant hardware, which does not exist yet.", src: ["horizon"] },
  falling: { text: "The estimates keep dropping. In 2022 one paper put it at 317 million qubits. A December 2026 paper works out how a fleet of machines, each prepared in advance, could cut the final step to about 21 seconds.", src: ["horizon", "fleet"] },
  viewsTitle: "What the experts say",
  views: [
    { big: "2030 to 2035", text: "A third of the experts in one survey gave it even odds or better of arriving in this window, Chaincode Labs reported in 2025.", src: ["chaincode"] },
    { big: "28 to 49%", text: "Chance within ten years, averaged over 26 experts. The survey asked about RSA-2048, a different target from Bitcoin's.", src: ["gri"] },
    { big: "1 in 6 by 2035", text: "Rising to about 30% by 2040 and 60% by 2050, in one 2026 model.", src: ["horizon"] },
    { big: "Decades", text: "Cryptographer Adam Back's view. He still wants Bitcoin to prepare, gradually.", src: ["back"] },
    { big: "Never", text: "Mathematician Gil Kalai holds that scalable quantum computers are impossible. Physicist Michel Dyakonov is also deeply sceptical.", src: ["kalai"] },
  ],
  other: { text: "The weakness reported in December is a separate question. If it proved practical against Bitcoin's curve, quantum timelines would not matter.", src: ["ruffing"] },
};

// 8. What you can do now.
export const TODO = [
  { lead: "Don't rush.", text: "Bitcoin has no quantum-safe address to move to yet. bc1z is a draft.", src: ["bip360"] },
  { lead: "Use a fresh address each time.", text: "It keeps your public key out of view until you spend. It is also better for privacy. It is a help, not a cure: keys leak in other ways too.", src: ["chaincode", "ruffing"] },
  { lead: "Never share your seed phrase.", text: "Not on a website, not by phone, not by post. Nobody honest will ask for it.", src: ["ledger"] },
  { lead: "Treat “quantum upgrade” messages as scams.", text: "Fake notices already use the phrase to get people to send coins, open links or type in recovery phrases. Being hurried is a warning sign.", src: ["upbit"] },
  { lead: "Watch for news from your own wallet.", text: "If an upgrade is ever adopted, you would choose when to move coins to the new kind of address. Your wallet would need to support it first.", src: ["theblock"] },
];
export const TODO_NOTE = "General education, not financial advice.";

// For the site search: one entry a section, plus the three building blocks.
export const QUANTUM_SEARCH = [
  { title: "Quantum and Bitcoin", id: "", description: "The short version: what quantum computers could do to Bitcoin, and the upgrades being drafted." },
  ...SECTIONS.map((s) => ({ title: s.title, id: s.id, description: s.answer })),
  ...BLOCKS.map((b) => ({ title: `${b.name}: ${b.tag}`, id: b.id, description: `${b.line} ${b.text}` })),
];
