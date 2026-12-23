// The passphrase page's worked example and strength figures. worker/test/seed-guides.test.mjs looks every roll up in EFF's
// large wordlist (https://www.eff.org/files/2016/07/18/eff_large_wordlist.txt), so an example that isn't on it fails the tests.
export const EXAMPLE = [
  ["42156", "neurosis"],
  ["33124", "grout"],
  ["21344", "creation"],
  ["46432", "ravage"],
  ["66632", "yummy"],
];

/** Bits of strength for a number of words: each is one of 7,776, so log2(7776) = 12.92 bits a word. */
export const bitsFor = (words) => words * Math.log2(7776);

export const STRENGTH = `Each word adds about 12.9 bits of entropy: 5 words ≈ ${bitsFor(5).toFixed(1)} bits; 6 words ≈ ${bitsFor(6).toFixed(1)} bits; 7 words ≈ ${bitsFor(7).toFixed(1)} bits. EFF recommends at least six.`;
