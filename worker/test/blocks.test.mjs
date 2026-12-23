import { test } from "node:test";
import assert from "node:assert/strict";
import { blockWords, nextState, readBlock } from "../../src/lib/blocks.js";

const block = (height, size = 1588685) => ({ height, size, id: "0".repeat(20) + "a".repeat(44), tx_count: 3919 });
const start = { latest: null, found: 0 };

test("blocks: the list a connection opens with shows the newest block without a glow", () => {
  const s = nextState(start, { blocks: [block(10), block(12), block(11)] });
  assert.equal(s.latest.height, 12);
  assert.equal(s.found, 0);
});

test("blocks: a block found now glows once, and never again for the same or an older height", () => {
  const a = nextState(start, { blocks: [block(12)] }), b = nextState(a, { block: block(13) });
  assert.deepEqual([b.latest.height, b.found], [13, 1]);
  assert.equal(nextState(b, { block: block(13) }), b);
  assert.equal(nextState(b, { block: block(9) }), b);
});

test("blocks: anything that isn't a whole block changes nothing", () => {
  for (const m of [null, {}, { block: null }, { block: { height: 5 } }, { blocks: [{}] }, { block: { ...block(5), id: "<b>" } }]) assert.equal(nextState(start, m), start);
  assert.equal(readBlock({ ...block(5), size: "big" }), null);
});

test("blocks: the size reads in MB, and in kB for an almost empty block", () => {
  assert.equal(blockWords(block(981305)), "Block 981,305 · 1.59 MB");
  assert.equal(blockWords(block(981306, 1521)), "Block 981,306 · 1.5 kB");
});
