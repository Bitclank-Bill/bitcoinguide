import { test } from "node:test";
import assert from "node:assert/strict";
import { ANSWER, blocksNow, blockWords, nextState, QUIET, readBlock, subscribe } from "../../src/lib/blocks.js";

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

/** A stand-in browser: its sockets do only what the test makes them do. */
const browser = (t) => {
  const sockets = [], events = () => { const on = {}; return { on, addEventListener: (k, f) => { on[k] = f; }, removeEventListener: (k) => { delete on[k]; } }; };
  const kept = Object.fromEntries(["WebSocket", "document", "window"].map((k) => [k, Object.getOwnPropertyDescriptor(globalThis, k)]));
  const put = (k, value) => Object.defineProperty(globalThis, k, { value, configurable: true, writable: true });
  const document = { hidden: false, ...events() }, window = events();
  put("document", document); put("window", window);
  put("WebSocket", class { constructor() { this.sent = []; this.closed = false; sockets.push(this); } send(m) { this.sent.push(JSON.parse(m).action); } close() { this.closed = true; } });
  t.mock.timers.enable({ apis: ["setTimeout"] });
  t.after(() => { for (const [k, d] of Object.entries(kept)) { if (d) Object.defineProperty(globalThis, k, d); else delete globalThis[k]; } });
  return { sockets, document, window, tick: (ms) => t.mock.timers.tick(ms) };
};
const say = (s, m) => s.onmessage({ data: JSON.stringify(m) });

test("blocks: a connection that died silently is noticed, dropped and made again; a quiet but living one is kept", (t) => {
  const { sockets, tick } = browser(t), stop = subscribe(() => {});
  assert.equal(sockets.length, 1);
  sockets[0].onopen(); say(sockets[0], { blocks: [block(2000)] });
  for (let i = 0; i < 5; i++) { tick(QUIET); assert.equal(sockets[0].sent.at(-1), "ping"); say(sockets[0], { pong: true }); tick(ANSWER - 1); }
  assert.equal(sockets.length, 1); assert.equal(sockets[0].closed, false);
  tick(QUIET); tick(ANSWER); // no answer this time
  assert.equal(sockets[0].closed, true);
  tick(5000);
  assert.equal(sockets.length, 2);
  sockets[1].onopen(); say(sockets[1], { block: block(2001) });
  assert.equal(blocksNow().latest.height, 2001);
  say(sockets[0], { block: block(2002) }); // the dead one waking up changes nothing
  assert.equal(blocksNow().latest.height, 2001);
  stop(); assert.equal(sockets[1].closed, true);
  tick(600000); assert.equal(sockets.length, 2);
});

test("blocks: one that never opens is given up; back online connects at once; a hidden page holds none", (t) => {
  const { sockets, document, window, tick } = browser(t), stop = subscribe(() => {});
  sockets[0].send = () => { throw new Error("still connecting"); };
  tick(QUIET); assert.equal(sockets[0].closed, true);
  tick(5000); assert.equal(sockets.length, 2);
  window.on.online(); assert.deepEqual([sockets.length, sockets[1].closed], [3, true]);
  document.hidden = true; document.on.visibilitychange(); assert.equal(sockets[2].closed, true);
  tick(600000); window.on.online(); assert.equal(sockets.length, 3);
  document.hidden = false; document.on.visibilitychange(); assert.equal(sockets.length, 4);
  stop();
});
