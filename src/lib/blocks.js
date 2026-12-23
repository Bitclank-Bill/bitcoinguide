import { useSyncExternalStore } from "react";

// New Bitcoin blocks as they are found, from mempool.space's public socket. One connection for the whole site, closed while
// the page is hidden. Nothing is sent but the request for blocks. Without a connection the site simply shows no block.
const FEED = "wss://mempool.space/api/v1/ws";

/** One block as the site uses it, or null when the message isn't a whole one. */
export const readBlock = (b) =>
  b && Number.isInteger(b.height) && b.height > 0 && Number.isFinite(b.size) && b.size > 0 && /^[0-9a-f]{64}$/.test(b.id)
    ? { height: b.height, size: b.size, id: b.id }
    : null;

/** "Block 981,305 · 1.59 MB" */
export const blockWords = ({ height, size }) =>
  `Block ${height.toLocaleString("en-US")} · ${size >= 1e5 ? `${(size / 1e6).toFixed(2)} MB` : `${(size / 1e3).toFixed(1)} kB`}`;

export const blockLink = ({ id }) => `https://mempool.space/block/${id}`;

/** What a message changes: a block found just now counts as `found`; the list a connection opens with never does. */
export const nextState = (state, message) => {
  const listed = Array.isArray(message?.blocks) ? message.blocks.map(readBlock).filter(Boolean).sort((a, b) => b.height - a.height)[0] : null;
  const fresh = readBlock(message?.block);
  const block = fresh || listed;
  if (!block || block.height <= (state.latest?.height || 0)) return state;
  return { latest: block, found: fresh ? state.found + 1 : state.found };
};

// A connection can die without the browser saying so (a change of Wi-Fi, a sleeping laptop), and blocks are minutes apart, so
// silence alone proves nothing. After QUIET without a message we ask mempool.space for a "pong", as its own site does
// (action "ping" in its websocket.service.ts). No answer within ANSWER means the connection is dead: drop it, make a new one.
export const QUIET = 30000, ANSWER = 10000;

let state = { latest: null, found: 0 }, socket = null, timer = 0, watch = 0, wait = 5000;
const listeners = new Set();
const set = (next) => { if (next !== state) { state = next; listeners.forEach((f) => f()); } };

const close = () => { clearTimeout(timer); clearTimeout(watch); const s = socket; socket = null; if (s) s.close(); };
const open = () => {
  clearTimeout(timer);
  if (socket || document.hidden || !listeners.size) return;
  let s;
  try { s = socket = new WebSocket(FEED); } catch { return; }
  const lost = () => { if (s !== socket) return; close(); timer = setTimeout(open, wait); wait = Math.min(wait * 2, 300000); };
  const heard = () => {
    clearTimeout(watch);
    watch = setTimeout(() => { watch = setTimeout(lost, ANSWER); try { s.send(JSON.stringify({ action: "ping" })); } catch { lost(); } }, QUIET);
  };
  heard(); // also catches one that never opens
  s.onopen = () => { s.send(JSON.stringify({ action: "want", data: ["blocks"] })); };
  s.onmessage = (e) => {
    if (s !== socket) return;
    wait = 5000;
    heard();
    try { set(nextState(state, JSON.parse(e.data))); } catch { /* not a message for us */ }
  };
  s.onclose = lost;
};
const onVisible = () => (document.hidden ? close() : open());
// Back on a network: whatever connection there was belongs to the old one.
const onOnline = () => { wait = 5000; close(); open(); };

/** Calls `f` on every change, and keeps the one connection open while anyone listens. Returns the way to stop. */
export const subscribe = (f) => {
  if (!listeners.size) { document.addEventListener("visibilitychange", onVisible); window.addEventListener("online", onOnline); }
  listeners.add(f);
  open();
  return () => { listeners.delete(f); if (!listeners.size) { document.removeEventListener("visibilitychange", onVisible); window.removeEventListener("online", onOnline); close(); } };
};

export const blocksNow = () => state;
export const useBlocks = () => useSyncExternalStore(subscribe, blocksNow);
