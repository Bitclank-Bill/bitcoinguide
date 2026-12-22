// The three EntropyLab GitHub issues the old site could open (base44/functions/openEntropyLab*). Titles and bodies are
// the originals. Opening one speaks for the owner on someone else's repository, so only an admin can, and only once the
// secret GITHUB_TOKEN is set (routes.js); without it the routes say so and do nothing.

export const REPO = "w-s-bitcoin/entropylab";

export const ISSUES = {
  openEntropyLabIssue: {
    title: 'Fix: card shuffle suit sometimes stays selected after a tap',
    body: `## Summary

In the **Cards** input mode, tapping a rank (e.g. \`A\`) then a suit (e.g. \`♥\`) usually commits the card and resets the pad for the next one. Intermittently the suit button keeps its \`.active\` (orange) state and **no card is committed** — you have to tap the suit again. Reported by a tester on the live site.

## Root cause

A single physical tap dispatches **two** events to the pad handler: the touch/pointer event (\`touchend\` / \`pointerup\`) **and** the synthesized \`click\` the browser fires afterward. The commit handler ran twice on one tap:

1. First run → commits the card, clears both \`.active\` states, advances.
2. Second run → re-toggles the suit's \`.active\`, then no-ops the commit because no rank is selected anymore → **pad left half-selected, suit bold.**

## Proposed fix

- Route the pad through \`click\` only; \`preventDefault()\` on \`touchend\` / \`pointerup\` so the browser does **not** synthesize a second \`click\`.
- Clear \`.active\` and advance **synchronously** on commit, so the pad never rests in a half-selected state.
- Add a per-pad commit guard so a double-dispatched \`click\` is ignored.

## Repro

Cards mode → tap \`A\` → tap \`♥\`. Repeat ~20×.

- **Before:** roughly 1 in N taps leaves the suit bold and drops the card.
- **After:** every tap commits exactly one card and the pad resets.

## Notes

- No change to the entropy / hashing path — only the pad's event wiring.
- The built \`entropylab.html\` is generated; this edits the source module that wires \`.card-suit-pad\` / \`.card-rank-pad\`. Rebuild to regenerate the standalone file.

## Reference implementation

The names below are illustrative — match them to the real module's identifiers. The important parts are the three changes marked (1)(2)(3).

\`\`\`js
// Reference fix for the EntropyLab Cards input pad.
//
// Drop this logic into the source module that wires \`.card-suit-pad\` and
// \`.card-rank-pad\` (the built entropylab.html is generated from that source).
// The names below are illustrative — match them to the real module's
// identifiers. The important parts are the three changes marked (1)(2)(3).

export function wireCardPad({ suitPad, rankPad, onCommit }) {
  // (3) Per-pad commit guard: a double-dispatched click is ignored so a single
  // physical tap never commits twice.
  let committing = false;

  let selectedSuit = null; // button element currently .active in suitPad
  let selectedRank = null; // button element currently .active in rankPad

  const setActive = (pad, button) => {
    pad.querySelectorAll("button").forEach((b) => b.classList.remove("active"));
    if (button) button.classList.add("active");
  };

  const clearSelection = () => {
    setActive(suitPad, null);
    setActive(rankPad, null);
    selectedSuit = null;
    selectedRank = null;
  };

  const tryCommit = () => {
    if (committing) return;          // (3) ignore a double-dispatched event
    if (!selectedSuit || !selectedRank) return; // need both halves of the card

    committing = true;
    try {
      // (2) Clear + advance synchronously so the pad never rests half-selected,
      // even if a stray second event lands before the (async) hash resolves.
      const suit = selectedSuit.dataset.suit;
      const rank = selectedRank.dataset.rank;
      clearSelection();
      onCommit({ suit, rank });       // onCommit may await hashing; that's fine
    } finally {
      committing = false;
    }
  };

  const handleSuit = (button) => {
    selectedSuit = button;
    setActive(suitPad, button);
    // Selecting a suit does not commit; wait for the rank. If a rank was
    // already chosen (user tapped rank first), commit now.
    if (selectedRank) tryCommit();
  };

  const handleRank = (button) => {
    selectedRank = button;
    setActive(rankPad, button);
    if (selectedSuit) tryCommit();
  };

  // (1) Route through click only and suppress the synthesized second event.
  // Without this, touchend/pointerup + click fire the handler twice per tap.
  const killSynthetic = (event) => event.preventDefault();

  suitPad.addEventListener("touchend", killSynthetic, { passive: false });
  rankPad.addEventListener("touchend", killSynthetic, { passive: false });
  suitPad.addEventListener("pointerup", killSynthetic);
  rankPad.addEventListener("pointerup", killSynthetic);

  suitPad.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (button) handleSuit(button);
  });
  rankPad.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (button) handleRank(button);
  });

  return { clearSelection };
}
\`\`\`

Opening this as an issue rather than a PR since the reference fix uses illustrative names — happy to adapt it to the real source module and open a PR if that's preferred.
`,
  },
  openEntropyLabI18nIssue: {
    title: 'Beta warning modal, banners, and section headers not translated when language is switched',
    body: `## Summary

The site now offers language options (Spanish, etc.), but several warning and header strings remain in English when the UI language is switched. The body content localizes correctly, but the warning/modal headers do not.

## Steps to reproduce

1. Open entropylab.online
2. Dismiss the beta modal
3. Switch the language selector to Spanish (ES)
4. Observe the top banners and section headers

## Expected

All UI strings localize, including:

- Beta modal: title "BETA SOFTWARE", body text, "I UNDERSTAND" button
- Top banners: "BETA SOFTWARE", "OFFLINE VERSION" / "ONLINE VERSION" headers + body
- Section headers (e.g. "RUN OFFLINE · BRING YOUR OWN ENTROPY", "Create. Derive. Verify.")

## Actual

Body content localizes to Spanish, but the warning headers stay in English. Confirmed on mobile Safari (ES selected):

- Banner header reads **"ONLINE VERSION"** while the body beneath it is fully Spanish
- "RUN OFFLINE · BRING YOUR OWN ENTROPY" remains English
- Beta modal title ("BETA SOFTWARE") and button ("I UNDERSTAND") remain English

## Why it matters

The warning banners are safety-critical — they tell users not to enter secrets on an online device. A Spanish-speaking user who sees an English header may skim past it assuming the body is also English, or miss the warning entirely if they only scan headings. Headers are the first thing read; leaving them untranslated undermines the warning's purpose.

## Notes

- Looks like the warning/modal/header strings bypass the i18n layer that the body copy goes through.
- Screenshot available on request (mobile Safari, ES selected, "ONLINE VERSION" header above a Spanish body).
`,
  },
  openEntropyLabKeyStationIssue: {
    title: 'Feature: Add All / multi-select for adding keys to Key Station after encrypted key upload',
    body: `## Summary

In the **Journal** mode, after uploading encrypted keys there is an option to add keys to the **Key Station**, but you have to add them **one by one**. When working with several keys (e.g. a multisig set), this is tedious and error-prone.

## Proposal

Add either (or both) of:

1. **"Add All" button** — a single action that adds every uploaded key to the Key Station in one click.
2. **Multi-select** — checkboxes or shift-click selection on the uploaded key list, then an "Add Selected" action.

## Context

- After importing encrypted keys into the Journal, the user currently taps each key individually to push it into the Key Station.
- For a typical 2-of-3 or 3-of-5 multisig setup, that's 3–5 manual round-trips that could be a single action.
- The underlying data is already available (the keys are parsed and displayed), so this is purely a UX improvement on the add-to-key-station flow.

## Repro

1. Open EntropyLab → Journal mode.
2. Import/upload encrypted keys (e.g. 3 keys for a multisig setup).
3. Observe: each key must be added to the Key Station individually.

## Notes

- No change to the cryptographic or storage path — only the Key Station add flow.
- The built \`entropylab.html\` is generated; this would edit the source module that wires the Journal → Key Station interaction. Rebuild to regenerate the standalone file.
`,
  },
};
