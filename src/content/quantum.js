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
  bull: { group: "debate", label: "Bull Bitcoin: The cost of a false alarm", by: "An exchange and wallet maker, on X, 22 Dec 2026. 14 min read", url: "https://x.com/bullbitcoin_/status/2135363437337207006" },
  theblock: { group: "debate", label: "The Block, 20 Dec", by: "Developers clash over Hashstone and Waystone", url: "https://www.theblock.co/news/ecosystems/2026-12-20-bitcoin-developers-clash-over-hashstone-quantum-upgrade-as-waystone-co-author-warns-of-systemic-risk-456236" },

  // Hashstone in depth
  hsPr: { group: "hashstone", label: "Hashstone draft rules, pull request", by: "bitcoin-hashstone/bips #4. Opened 22 Dec 2026, not merged", url: "https://github.com/bitcoin-hashstone/bips/pull/4" },
  hsDraft: { group: "hashstone", label: "Hashstone draft rules, full text", by: "Brandon Black, Eric Voskuil, James O'Beirne. Draft, no BIP number", url: "https://github.com/bitcoin-hashstone/bips/blob/804619bd56cf69c2a962183eef0a231d49bf8557/bip-hashstone-c2-tapscript.md" },
  p521Draft: { group: "hashstone", label: "P-521 signatures, full text", by: "Brandon Black. Draft, no BIP number", url: "https://github.com/bitcoin-hashstone/bips/blob/804619bd56cf69c2a962183eef0a231d49bf8557/bip-p521-schnorr.md" },
  hsCode: { group: "hashstone", label: "Hashstone test code", by: "A branch of a Bitcoin Core copy", url: "https://github.com/bitcoin-hashstone/bitcoin/tree/hashstone-c2-p521" },
  hsSlow: { group: "hashstone", label: "The slow-block report", by: "Comment on the older test code, 22 Dec 2026", url: "https://github.com/bitcoin-hashstone/bitcoin/pull/2" },
  hsInterop: { group: "hashstone", label: "Two programs compared", by: "KDDavis91, 21 Dec 2026. Earlier version of the design", url: "https://github.com/bitcoin-hashstone/bitcoin/pull/3" },
  libbitcoin: { group: "hashstone", label: "libbitcoin: Hashcover support", by: "Eric Voskuil. Merged 12 Dec 2026", url: "https://github.com/libbitcoin/libbitcoin-system/pull/2242" },
  libsecp521: { group: "hashstone", label: "libsecp521r1", by: "The P-521 code Hashstone uses", url: "https://github.com/rbitcoin-org/libsecp521r1" },
  hsms: { group: "hashstone", label: "Survey of 13 signing devices", by: "arbedout, Delving Bitcoin, 19 Dec 2026", url: "https://delvingbitcoin.org/t/sok-waystone-hashcover-and-hsm-support/3833" },
  optech: { group: "hashstone", label: "Bitcoin Optech, 18 Dec", by: "A weekly technical newsletter, the day before Hashstone", url: "https://bitcoinops.org/en/newsletters/2026/12/18/" },
  bip3: { group: "hashstone", label: "BIP 3: how a BIP is handled", by: "Bitcoin's process for proposals", url: "https://github.com/bitcoin/bips/blob/master/bip-0003.md" },
  bip341: { group: "hashstone", label: "BIP 341: Taproot", by: "Shows how the last upgrade was switched on", url: "https://github.com/bitcoin/bips/blob/master/bip-0341.mediawiki" },
  maxwell521: { group: "hashstoneVoices", label: "Maxwell on why P-521 is needed", by: "Delving Bitcoin, 12 Dec 2026", url: "https://delvingbitcoin.org/t/hashcover-safeguard-ecc-break-with-mimimal-change/3559/12" },
  maxwellBacks: { group: "hashstoneVoices", label: "Greg Maxwell", by: "Delving Bitcoin, 22 Dec 2026", url: "https://delvingbitcoin.org/t/hashstone-hashcover-p-521/3835/134" },
  maxwellRole: { group: "hashstoneVoices", label: "Maxwell on his role", by: "Delving Bitcoin, 22 Dec 2026", url: "https://delvingbitcoin.org/t/hashstone-hashcover-p-521/3835/175" },
  maxwellBubble: { group: "hashstoneVoices", label: "Maxwell on online debate", by: "Delving Bitcoin, 21 Dec 2026", url: "https://delvingbitcoin.org/t/hashstone-hashcover-p-521/3835/90" },
  maxwellFreeze: { group: "hashstoneVoices", label: "Maxwell on freezing coins", by: "Delving Bitcoin, 22 Dec 2026", url: "https://delvingbitcoin.org/t/hashstone-hashcover-p-521/3835/145" },
  maxwellHatch: { group: "hashstoneVoices", label: "Maxwell on a middle backup", by: "Delving Bitcoin, 22 Dec 2026", url: "https://delvingbitcoin.org/t/hashstone-hashcover-p-521/3835/182" },
  maxwellTwo: { group: "hashstoneVoices", label: "Maxwell on two address types", by: "Delving Bitcoin, 22 Dec 2026", url: "https://delvingbitcoin.org/t/hashstone-hashcover-p-521/3835/155" },
  benthecarman: { group: "hashstoneVoices", label: "benthecarman", by: "Delving Bitcoin, 21 Dec 2026", url: "https://delvingbitcoin.org/t/hashstone-hashcover-p-521/3835/47" },
  toth: { group: "hashstoneVoices", label: "Andrew Toth", by: "Delving Bitcoin, 22 Dec 2026", url: "https://delvingbitcoin.org/t/hashstone-hashcover-p-521/3835/110" },
  linus: { group: "hashstoneVoices", label: "Robin Linus", by: "Delving Bitcoin, 22 Dec 2026", url: "https://delvingbitcoin.org/t/hashstone-hashcover-p-521/3835/181" },
  gibson: { group: "hashstoneVoices", label: "Adam Gibson", by: "Delving Bitcoin, 19 Dec 2026", url: "https://delvingbitcoin.org/t/hashstone-hashcover-p-521/3835/12" },
  kummerle: { group: "hashstoneVoices", label: "Christian Kümmerle", by: "Delving Bitcoin, 20 Dec 2026", url: "https://delvingbitcoin.org/t/hashstone-hashcover-p-521/3835/31" },
  shesek: { group: "hashstoneVoices", label: "shesek", by: "Delving Bitcoin, 22 Dec 2026", url: "https://delvingbitcoin.org/t/hashstone-hashcover-p-521/3835/114" },
  pouliot: { group: "hashstoneVoices", label: "Francis Pouliot", by: "Delving Bitcoin, 19 Dec 2026", url: "https://delvingbitcoin.org/t/hashstone-hashcover-p-521/3835/3" },
  dario: { group: "hashstoneVoices", label: "Dario on who is posting", by: "Delving Bitcoin, 22 Dec 2026", url: "https://delvingbitcoin.org/t/hashstone-hashcover-p-521/3835/196" },
  schnelli: { group: "hashstoneVoices", label: "Jonas Schnelli", by: "Delving Bitcoin, 20 Dec 2026", url: "https://delvingbitcoin.org/t/hashstone-hashcover-p-521/3835/17" },
  backSignal: { group: "hashstoneVoices", label: "Adam Back on visible migration", by: "Delving Bitcoin, 22 Dec 2026", url: "https://delvingbitcoin.org/t/hashstone-hashcover-p-521/3835/201" },
  vukolic: { group: "hashstoneVoices", label: "Marko Vukolic", by: "Delving Bitcoin, 22 Dec 2026", url: "https://delvingbitcoin.org/t/hashstone-hashcover-p-521/3835/200" },
  plutoshine: { group: "hashstoneVoices", label: "plutoshine", by: "Delving Bitcoin, 22 Dec 2026", url: "https://delvingbitcoin.org/t/hashstone-hashcover-p-521/3835/208" },
  zhangK: { group: "hashstoneVoices", label: "Kaixuan Zhang", by: "Delving Bitcoin, 22 Dec 2026", url: "https://delvingbitcoin.org/t/hashstone-hashcover-p-521/3835/226" },
  coralloMultisig: { group: "hashstoneVoices", label: "Corallo on shared wallets", by: "Delving Bitcoin, 22 Dec 2026", url: "https://delvingbitcoin.org/t/hashstone-hashcover-p-521/3835/216" },
  nunchukMultisig: { group: "hashstoneVoices", label: "Nunchuk on shared wallets", by: "Delving Bitcoin, 22 Dec 2026", url: "https://delvingbitcoin.org/t/hashstone-hashcover-p-521/3835/218" },
  cestari: { group: "hashstoneVoices", label: "An optional off switch", by: "erickcestari, Delving Bitcoin, 21 Dec 2026", url: "https://delvingbitcoin.org/t/hashstone-hashcover-p-521/3835/52" },
  chilton: { group: "hashstoneVoices", label: "Technical questions", by: "Chili Chilton, Delving Bitcoin, 22 Dec 2026", url: "https://delvingbitcoin.org/t/hashstone-hashcover-p-521/3835/221" },
  chiltonWait: { group: "hashstoneVoices", label: "Chilton on payments in waiting", by: "Delving Bitcoin, 22 Dec 2026", url: "https://delvingbitcoin.org/t/hashstone-hashcover-p-521/3835/222" },
  obeirneFreeze: { group: "hashstoneVoices", label: "O'Beirne on freezing coins", by: "Delving Bitcoin, 22 Dec 2026", url: "https://delvingbitcoin.org/t/hashstone-hashcover-p-521/3835/152" },
  townsCheck: { group: "hashstoneVoices", label: "Towns on the signature check", by: "Delving Bitcoin, 22 Dec 2026", url: "https://delvingbitcoin.org/t/hashstone-hashcover-p-521/3835/191" },
  poinsot: { group: "hashstoneVoices", label: "Antoine Poinsot", by: "Delving Bitcoin, 22 Dec 2026", url: "https://delvingbitcoin.org/t/waystone-bitcoin-cryptography-upgrade-proposal/3789/144" },
  jla: { group: "hashstoneVoices", label: "jla", by: "Delving Bitcoin, 18 Dec 2026", url: "https://delvingbitcoin.org/t/waystone-bitcoin-cryptography-upgrade-proposal/3789/29" },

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
  { key: "hashstone", label: "Hashstone: drafts and code" },
  { key: "hashstoneVoices", label: "Hashstone: what people said" },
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
  { id: "hashstone", group: "What's happening", title: "Hashstone in depth", answer: "How it works, what it costs, who backs it, and what is still open." },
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
  { date: "14 Dec", title: "SHRINCS tried in a real wallet", text: "Francis Pouliot of Bull Bitcoin publishes data from 101,457 test payments signed with SHRINCS, on a test network. A demo of moving savings to a new address follows a day later. The company says it found many problems, and that a good app can solve most of them.", src: ["bull"] },
  { date: "15 Dec", title: "A public paper, and a number for SHRINCS", text: "Kaiyi Zhang posts a mostly AI-written method against elliptic curves. Its own notes said no human had yet checked and understood any part of it. At Bitcoin's key size he estimates it is slower than methods already known. The same day SHRINCS gets its number, BIP 363. A number is not approval.", src: ["zhang", "aaronson", "shrincs"] },
  { date: "17 Dec", title: "Waystone", big: true, text: "The first design comes back, revised and named. A feature that could have switched off the bigger curve after a proven break is dropped, after pushback.", src: ["waystone"] },
  { date: "19 Dec", title: "Hashstone", big: true, text: "Hashcover returns with the bigger curve added, as a rival to Waystone.", src: ["hashstone"] },
  { date: "22 Dec", title: "Hashstone's draft rules", text: "Hashstone's authors post draft rules. SHRINCS now goes through Bitcoin's existing signature check instead of a new one. Both threads are still busy, and neither design is final.", src: ["hsPr", "hsDraft"] },
];

// How fast to move: a fair case for each side, three points each.
export const HURRY = {
  title: "Should Bitcoin hurry?",
  sides: [
    {
      name: "Move quickly",
      points: [
        { text: "A serious attack that needs no quantum computer is plausible, and nobody outside the private briefings can rule it out, says Tim Ruffing.", src: ["ruffing"] },
        { text: "If Bitcoin waits for proof, the people keeping the details private decide when it moves, he says.", src: ["ruffing"] },
        { text: "Nine developers made this their top priority, and want drafts ready by the end of January.", src: ["devs"] },
      ],
    },
    {
      name: "Take more time",
      points: [
        { text: "Nobody has publicly shown a weakness in Bitcoin itself. Changing its rules over a rumour would show that pressure works, says Bull Bitcoin.", src: ["bull"] },
        { text: "An upgrade has its own dangers. A new curve could turn out to be weak, or a wallet could get the new signatures wrong and lose coins.", src: ["bull"] },
        { text: "The parts are still improving. Test versions of the large SHRINCS signature are shrinking towards 2,500 bytes, so rushing could lock in a worse one.", src: ["bull"] },
      ],
    },
  ],
  note: { text: "Bull Bitcoin sells bitcoin and makes the BULL Wallet. It is building the upgrade anyway, so people can test it, and says nobody has to move any coins now.", src: ["bull"] },
};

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
  two: { text: "The counter is a problem if you use the same seed phrase in two wallets, or on two hardware devices. Neither knows what the other has signed, says Bull Bitcoin.", src: ["bull"] },
};
// Bytes. `from` is where a range starts. `safe`: designed to resist quantum computers.
export const SIZES = {
  title: "Signature size, drawn to scale",
  note: "Bytes per signature. A paler bar shows a range. The last two are there for comparison.",
  rows: [
    { name: "Schnorr", use: "Bitcoin today", bytes: 64, safe: false, src: ["bip340"] },
    { name: "P-521", use: "both proposals", bytes: 132, label: "131 or 132", safe: false, src: ["waystone", "hsDraft"] },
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
    { label: "Checking SHRINCS", waystone: "Reuses the existing signature check", hashstone: "The same, since its 22 Dec draft. It first planned a separate check", src: ["waystone", "hsDraft", "hashstone"] },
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
        { text: "People who want today's keys can keep today's addresses. The new one doesn't need them, says Kaixuan Zhang.", src: ["zhangK"] },
        { text: "An option can be added later. Taking away one that people use would mean taking coins, says Wuille.", src: ["wuilleRemove"] },
      ],
    },
    {
      name: "Yes",
      who: "Hashstone's side",
      points: [
        { text: "It should be the user's choice. If you don't reuse addresses, you get today's low fees plus a hidden backup, says O'Beirne.", src: ["hashstone"] },
        { text: "An address can't prove a wallet is safe. People should judge the wallet, not trust a bc1z label, says O'Beirne.", src: ["obeirneWallets"] },
        { text: "Leaving today's key out could backfire. People who want it would stay in Taproot, where the key shows, and have to rush across if it broke, says Bull Bitcoin.", src: ["bull"] },
        { text: "Good practice can live in wallet standards instead of Bitcoin's rules, suggests Anthony Towns.", src: ["towns"] },
      ],
    },
  ],
  between: { text: "Some sit in between. Matt Morehouse backs Hashstone, but says it oversells keeping keys private and wants today's-key-only spending kept as an advanced, non-default option.", src: ["morehouse"] },
  granted: { text: "Each side grants a limit. Corallo says neither proposal makes Bitcoin quantum-proof. O'Beirne accepts that a payment made with today's key could be attacked while it waits, and calls the risk very small.", src: ["coralloScope", "obeirneRisk"] },
  old: { text: "What about old coins that never move? Neither design settles that. A separate draft, BIP 361, would phase out old signatures over about five years after activation. It is not adopted.", src: ["design", "bip361"] },
};

// 6b. Hashstone in depth. Everything here is about a draft, so date it: change `asOf` whenever a fact changes.
// `parts` are the sub-headings, in order; each id also works as /quantum#id.
export const HASHSTONE = {
  asOf: "As of 22 December 2026, 20:59 UTC. Hashstone is a draft and changes daily.",
  parts: [
    { id: "hashstone-changes", title: "What it would change" },
    { id: "hashstone-spend", title: "How a payment works, with a hidden backup" },
    { id: "hashstone-cost", title: "The choices and what they cost" },
    { id: "hashstone-you", title: "What you and your wallet would do" },
    { id: "hashstone-old", title: "What happens to old coins" },
    { id: "hashstone-drafts", title: "The drafts and the code" },
    { id: "hashstone-people", title: "Who is for it, and who isn't" },
    { id: "hashstone-open", title: "What is still open" },
    { id: "hashstone-path", title: "From draft to activation" },
  ],
  intro: { text: "Hashstone is a plan to give Bitcoin a way out if today's keys ever become unsafe, with as few changes as possible. Its authors say they know of no solid evidence that today's keys are broken.", src: ["hashstoneSite"] },
  history: { text: "It began on 11 December as Hashcover, with SHRINCS and no bigger curve. Greg Maxwell, among others, argued that SHRINCS signatures alone would take too much room to move everyone in time. P-521 was added and the plan was renamed on 19 December.", src: ["hashcover", "maxwell521", "hashstone"] },

  changes: {
    list: [
      { lead: "A new address type.", text: "P2MR, starting bc1z. It hides every way to spend until one is used. This part is BIP 360, by other authors.", src: ["bip360"] },
      { lead: "Two new kinds of key.", text: "P-521 and SHRINCS join today's key. Bitcoin would tell them apart by their length: 32, 66 or 48 bytes.", src: ["hsDraft"] },
      { lead: "Room for bigger signatures.", text: "One piece of data in the new kind of script could be 6,000 bytes. Today's limit is 520.", src: ["hsDraft"] },
      { lead: "A price for the extra work.", text: "The new signatures take longer to check, so each counts for more against a limit that keeps blocks quick to verify.", src: ["hsDraft"] },
    ],
    same: { text: "Today's addresses and scripts keep their rules. It would be a soft fork: older software would still accept the new blocks, but wouldn't check the new rules.", src: ["hsDraft"] },
    moved: { text: "One part changed within days. The first post planned a separate command for checking SHRINCS. Anthony Towns questioned it, James O'Beirne agreed, and the draft of 22 December uses the existing check instead.", src: ["hashstone", "townsCheck", "obeirneOpcode", "hsDraft"] },
  },

  spend: {
    title: "One address, two ways out",
    summary: "On a normal day you pay with today's key and the backup stays hidden. If today's keys look weak, you pay with the backup and today's key stays hidden.",
    states: [
      { name: "A normal day", note: "Pay the cheap way.", used: 0 },
      { name: "If today's keys look weak", note: "Use the backup instead.", used: 1 },
    ],
    ways: ["Today's key", "Backup: P-521, SHRINCS or both"],
    src: ["hashstone", "bip360"],
    steps: [
      { lead: "Your wallet makes the address.", text: "It lists the ways you may spend and turns the list into one fingerprint. The backup goes in now. It can't be added to that address later.", src: ["bip360"] },
      { lead: "Someone pays you.", text: "They see only the bc1z address, not the list behind it.", src: ["bip360"] },
      { lead: "You spend.", text: "Your wallet shows the one way it uses, plus a short hash that stands in for the rest. The network checks both against the fingerprint.", src: ["bip360"] },
      { lead: "Your change goes to a new address.", text: "Reusing the old one would leave your key in view.", src: ["hashstone", "chaincode"] },
    ],
    failsTitle: "When the backup doesn't help",
    fails: [
      { lead: "You reused the address.", text: "Your key is already public, so a thief who can break it doesn't need your backup.", src: ["hashstone", "bip360"] },
      { lead: "Your key was shared some other way.", text: "Hardware wallets, shared wallets and Lightning pass public keys around.", src: ["coralloKeys"] },
      { lead: "Your payment is still waiting.", text: "Paying with today's key shows it until the payment confirms. O'Beirne accepts this risk can't be removed and thinks it is very small.", src: ["chiltonWait", "obeirneRisk"] },
    ],
  },

  cost: {
    title: "How much room a simple payment takes",
    note: "In vbytes, which fees are charged by. One coin in, two out, with one other way hidden behind it. Our arithmetic from the drafts.",
    rows: [
      { name: "Taproot", use: "today", vb: 154, safe: false },
      { name: "Today's key", use: "in the new address", vb: 171, safe: false },
      { name: "P-521", use: "", vb: 197, safe: false },
      { name: "Today's key + P-521", use: "", vb: 222, safe: false },
      { name: "SHRINCS, small", use: "", from: 297, vb: 1314, label: "297 to 1,314", safe: true },
      { name: "SHRINCS, large", use: "", vb: 1604, label: "1,604", safe: true },
    ],
    src: ["hsDraft", "bip360", "bip341"],
    facts: [
      { text: "So an everyday payment with a hidden backup would need about 11% more room than Taproot today. The backup only costs more if you use it.", src: ["hsDraft", "bip360"] },
      { text: "The large SHRINCS signature would need about ten times the room. A full block could hold roughly 5,800 simple payments made with today's key, but only about 620 of those (our arithmetic). That is the main argument for including P-521.", src: ["hsDraft", "maxwell521"] },
      { text: "Small SHRINCS signatures need a counter that never repeats. The draft says a wallet that can't guarantee that should use the large kind.", src: ["hsDraft"] },
    ],
  },

  you: {
    columns: [
      { name: "You", points: [
        { text: "Nothing now. The new addresses aren't active. The draft warns that coins sent to one before activation could be taken by anyone.", src: ["hsDraft"] },
        { text: "Later, if it is adopted: update your wallet, then move coins to a new address if you choose to.", src: ["theblock"] },
        { text: "Use each address once. The hidden backup depends on it.", src: ["hashstone"] },
      ] },
      { name: "Your wallet", points: [
        { text: "Learn two new kinds of signature and build the backup into each new address.", src: ["hsDraft", "hashstone"] },
        { text: "Pick a sensible default. Nunchuk's early mock-up recommends today's key and P-521 together, and keeps today's key alone as a lower-fee choice.", src: ["nunchuk"] },
        { text: "Keep public keys private and warn about reuse.", src: ["nunchukMultisig"] },
      ] },
    ],
    hardware: { text: "Hardware may take longer. A survey of 13 security devices used by large holders found none that support either new signature out of the box. That applies to Waystone too.", src: ["hsms"] },
  },

  old: [
    { text: "Nothing would happen to them by themselves. Hashstone doesn't freeze, move or expire old coins. They also gain no protection until their owner moves them to a new address.", src: ["theblock", "hsDraft"] },
    { text: "The first post said that keeping today's key would stop others from freezing older coins later. Maxwell, who backs Hashstone, called that a mistake: a later change could still freeze them. O'Beirne says it isn't a goal of the plan.", src: ["hashstone", "maxwellFreeze", "obeirneFreeze"] },
  ],

  drafts: {
    // state: the word shown at the right
    rows: [
      { name: "New address, P2MR", what: "BIP 360. In Bitcoin's own list of proposals.", state: "Draft", src: ["bip360"] },
      { name: "SHRINCS signature", what: "BIP 363. Submitted to that list and still open.", state: "Not merged", src: ["bip363"] },
      { name: "Hashstone's rules", what: "Ties the parts together. Posted 22 December in Hashstone's own project, not yet submitted to Bitcoin's list.", state: "No number", src: ["hsPr"] },
      { name: "P-521 signature", what: "Based on Olaoluwa Osuntokun's work. In the same place.", state: "No number", src: ["p521Draft"] },
    ],
    code: [
      { text: "Test code exists for a copy of Bitcoin Core. The draft comes with 143 example payments that other programs can check themselves against.", src: ["hsCode", "hsDraft"] },
      { text: "Two other node programs are involved: rbitcoin and libbitcoin, which took in the earlier Hashcover version on 12 December. An outside test ran 153 cases of an earlier version through Core and rbitcoin, and they agreed on all of them.", src: ["hashstoneSite", "libbitcoin", "hsInterop"] },
      { text: "It isn't finished work. The P-521 code says it has had no formal outside audit, and the SHRINCS security proof is still being written. Hashstone's own site still described the older design when we checked.", src: ["libsecp521", "shrincs", "hashstoneSite"] },
    ],
  },

  people: {
    authors: { text: "James O'Beirne leads the discussion. Brandon Black, Eric Voskuil and O'Beirne signed the newest draft. The site also names Jon Atack, benthecarman, Evan Kaloudis, Portland.HODL, Dario, Francis Pouliot for Bull Bitcoin, and Hugo for Nunchuk as contacts.", src: ["hsDraft", "hashstoneSite"] },
    verdict: {
      title: "Support has grown, but it is contested",
      text: "Named support for Hashstone grew between 19 and 22 December, and at least one Waystone backer switched. The authors of Waystone who have replied still object to its central choice.",
      src: ["benthecarman", "toth", "linus", "wuilleRemove", "poinsot"],
      points: [
        { text: "A forum is not a vote. Its thread had 231 posts from 47 accounts, and five of those wrote nearly half (our count).", src: ["hashstone"] },
        { text: "People on Hashstone's own side say the same. Maxwell calls these debates small bubbles. Dario says a handful of accounts did most of the talking.", src: ["maxwellBubble", "dario"] },
        { text: "We found no official position from the Bitcoin Core project, from miners or from exchanges.", src: [] },
      ],
    },
    sides: [
      { name: "Support Hashstone", people: [
        { who: "Greg Maxwell", when: "22 Dec", text: "Says it is what he would propose himself. He isn't involved in building it.", src: ["maxwellBacks", "maxwellRole"] },
        { who: "Andrew Toth", when: "22 Dec", text: "Wants the most options. Adding today's key back later would be hard.", src: ["toth"] },
        { who: "Robin Linus", when: "22 Dec", text: "Doubts large holders would risk their coins to save on fees.", src: ["linus"] },
        { who: "Hugo, founder of Nunchuk", when: "22 Dec", text: "Argues for it, and is sketching wallet choices around it.", src: ["nunchuk"] },
        { who: "shesek", when: "22 Dec", text: "Currently prefers it.", src: ["shesek"] },
        { who: "benthecarman", when: "21 Dec", text: "Backed Waystone first, then signed on here. Would accept either.", src: ["benthecarman"] },
        { who: "Christian Kümmerle", when: "20 Dec", text: "Likes that cheap payments stay possible. Wants wallets to hide keys by default.", src: ["kummerle"] },
        { who: "Lyn Alden and Cory Klippsten", when: "20 Dec", text: "Backed it on X, The Block reports.", src: ["theblock"] },
        { who: "Adam Gibson", when: "19 Dec", text: "Backs the idea, and expects some confusion and danger on the way.", src: ["gibson"] },
        { who: "Francis Pouliot", when: "19 Dec", text: "Supports it as written. A day later he said it should not be switched on soon, and perhaps never, The Block reports.", src: ["pouliot", "theblock"] },
      ] },
      { name: "In between", people: [
        { who: "Matt Morehouse", when: "22 Dec", text: "Backs the design. Wants today's key alone kept as an advanced choice.", src: ["morehouse"] },
        { who: "Anthony Towns", when: "22 Dec", text: "Prefers wallet standards over strict rules. Has criticised parts of both.", src: ["towns", "townsCheck"] },
        { who: "Adam Back", when: "22 Dec", text: "Sees value in people being able to see how many coins have moved. Picks no side there.", src: ["backSignal"] },
        { who: "Marko Vukolic", when: "22 Dec", text: "Suggests activating both, as two address types.", src: ["vukolic"] },
        { who: "plutoshine", when: "22 Dec", text: "Prefers Waystone, but would accept Hashstone.", src: ["plutoshine"] },
        { who: "Jonas Schnelli", when: "20 Dec", text: "Puts agreement first. Leans toward leaving today's key out for now.", src: ["schnelli"] },
        { who: "Rob Hamilton", when: "20 Dec", text: "Hasn't signed on, but is closer to Hashstone, The Block reports.", src: ["theblock"] },
      ] },
      { name: "Object, or back Waystone", people: [
        { who: "Pieter Wuille", when: "22 Dec", text: "Waystone author. An option in use can't be removed later without taking coins.", src: ["wuilleRemove"] },
        { who: "Matt Corallo", when: "19 and 22 Dec", text: "Says counting on hidden public keys is unrealistic, above all in shared wallets.", src: ["coralloKeys", "coralloMultisig"] },
        { who: "Antoine Poinsot", when: "22 Dec", text: "Fears a move that still leans on today's keys would waste the one good chance.", src: ["poinsot"] },
        { who: "Kaixuan Zhang", when: "22 Dec", text: "Says it puts the problem off, and that people who want today's keys can keep today's addresses.", src: ["zhangK"] },
        { who: "jla", when: "18 Dec", text: "Backed Waystone in full, the day before Hashstone appeared.", src: ["jla"] },
      ] },
    ],
  },

  open: [
    { lead: "Today's key alone: allowed or not?", text: "This is the main dispute. The comparison above gives both sides.", src: ["hashstone", "waystone"] },
    { lead: "One address type or two?", text: "Two would let each side have its rules and let people see which is used. Maxwell says Waystone's authors turned that down.", src: ["vukolic", "maxwellTwo"] },
    { lead: "Can a hostile block slow the network?", text: "A tester found scripts that took nine to ten times longer to check. The new draft answers with a shortcut node software should use. Without it, one block could take over ten seconds instead of about two. The shortcut is advice, not a rule.", src: ["hsSlow", "chilton", "hsDraft"] },
    { lead: "How do shared wallets hide their keys?", text: "Co-signers normally swap public keys. Corallo sees a serious gap. Nunchuk says sharing them privately in a small group is a much smaller risk than showing them on the blockchain.", src: ["coralloMultisig", "nunchukMultisig"] },
    { lead: "What should the backup be?", text: "Maxwell suggested adding P-521 with today's key as a cheaper first backup, before SHRINCS.", src: ["maxwellHatch"] },
    { lead: "Is P-521 the right bigger curve?", text: "Bull Bitcoin would spend a few more months reviewing another, Ed448, whose designers explained how they chose its numbers. P-521 has been a US standard since 2000 and is far more widely used. This question applies to Waystone too.", src: ["bull"] },
    { lead: "Should there be an off switch?", text: "One poster suggests an optional one, for people who want their coins to refuse a broken key.", src: ["cestari"] },
    { lead: "Are separate checks as tight as a combined key?", text: "Hashstone checks each signature on its own. A poster asks whether someone could then alter the weaker one. We found no answer yet.", src: ["chilton"] },
  ],

  path: {
    title: "Where Hashstone is now",
    summary: "Eight steps. The first is done, the second is under way, and the other six have not started.",
    // state: done, now or next
    steps: [
      { state: "done", name: "Idea posted", text: "11 December as Hashcover, 19 December as Hashstone.", src: ["hashcover", "hashstone"] },
      { state: "now", name: "Draft rules and test code", text: "First full draft on 22 December. More testing and outside review to come.", src: ["hsPr", "hashstoneSite"] },
      { state: "next", name: "Sent to Bitcoin's own projects", text: "The authors say they'll do this once things settle. A BIP number means it is on file, not approved.", src: ["obeirneOpcode", "bip3"] },
      { state: "next", name: "Reviewed and added to node software", text: "The people who maintain Bitcoin Core and other programs would have to accept the code. Nothing has been sent to them yet.", src: ["obeirneOpcode"] },
      { state: "next", name: "Terms for switching on agreed", text: "A start date, and how many miners must signal. Taproot needed 90% of blocks in a two-week window.", src: ["bip341"] },
      { state: "next", name: "Active on the network", text: "The rules begin at a set block. Taproot's was 709,632.", src: ["bip341"] },
      { state: "next", name: "Wallets add support", text: "Each wallet decides when, and which choices to offer.", src: ["hsDraft"] },
      { state: "next", name: "You decide", text: "Move your coins, or leave them where they are.", src: ["theblock"] },
    ],
    note: { text: "This is the usual order, not a promise. Hashstone has no activation date and no agreed method, and Waystone would face the same steps.", src: ["hsDraft", "theblock"] },
    next: { text: "What to watch: Hashstone's plan is to build, test, then wait for more information and agreement. Waystone's authors aim to finish their drafts in January. Bitcoin Optech's 18 December issue came out before Hashstone, so it says nothing about it.", src: ["hashstoneSite", "theblock", "optech"] },
  },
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

// For the site search: one entry a section, plus the three building blocks and the parts of Hashstone.
export const QUANTUM_SEARCH = [
  { title: "Quantum and Bitcoin", id: "", description: "The short version: what quantum computers could do to Bitcoin, and the upgrades being drafted." },
  ...SECTIONS.map((s) => ({ title: s.title, id: s.id, description: s.answer })),
  ...HASHSTONE.parts.map((p) => ({ title: `Hashstone: ${p.title}`, id: p.id, description: "From Hashstone in depth, on the Quantum page." })),
  ...BLOCKS.map((b) => ({ title: `${b.name}: ${b.tag}`, id: b.id, description: `${b.line} ${b.text}` })),
];
