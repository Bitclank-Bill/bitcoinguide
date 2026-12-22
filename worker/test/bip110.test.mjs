import { test } from "node:test";
import assert from "node:assert/strict";
import { outside, reply, site, worker } from "./site.mjs";
import { parseBip110, refreshBip110Status, BIP110_PROMPT } from "../src/bip110.js";
import { CRONS } from "../src/config.js";
import { readJsonc } from "./cloudflare-host.mjs";

const fakeLlm = (answers) => { const asked = []; const fn = async (env, params) => { asked.push(params); return answers.shift(); }; fn.asked = asked; return fn; };

test("BIP-110: the model's numbers are read safely", () => {
  const p = parseBip110({ signalRate: "12.5", signalingBlocks: 120, periodBlocks: "960", blocksLeft: null, daysLeft: "soon", periodProgress: 47.6, signalsNeeded: 989, summary: 42 });
  assert.deepEqual(p, { signalRate: 12.5, signalingBlocks: 120, periodBlocks: 960, blocksLeft: 0, daysLeft: 0, periodProgress: 47.6, signalsNeeded: 989, summary: "", sourceUrl: "https://bip110.org/monitor" });
  assert.equal(parseBip110(undefined).signalRate, 0);
  assert.equal(parseBip110({ signalRate: Infinity }).signalRate, 0);
});

test("BIP-110: refresh keeps one row, and fetchBip110Signaling serves it with the lock-in numbers", async () => {
  const s = site(), v = s.visitor();
  assert.deepEqual((await v.call("/api/functions/fetchBip110Signaling", {})).data, { ok: false, empty: true });
  const llm = fakeLlm([{ signalRate: 10, signalingBlocks: 100, periodBlocks: 1000, blocksLeft: 1016, daysLeft: 7, periodProgress: 49.6, signalsNeeded: 1009, summary: "BIP-110 limits data." }, { signalRate: 11, summary: "Later." }]);
  await refreshBip110Status(s.env, llm);
  await refreshBip110Status(s.env, llm);
  assert.equal(llm.asked[0].prompt, BIP110_PROMPT);
  assert.equal(s.db.raw.prepare("SELECT COUNT(*) AS n FROM bip110_status").get().n, 1);
  const r = (await v.call("/api/functions/fetchBip110Signaling", {})).data;
  assert.equal(r.ok, true);
  assert.equal(r.signalRate, 11);
  assert.equal(r.summary, "Later.");
  assert.equal(r.lockInThreshold, 1109);
  assert.ok(r.updatedDate);
});

test("only an admin can run the BIP-110 refresh by hand; the weekly post is gone", async () => {
  const s = site(), a = await s.member();
  assert.equal((await a.call("/api/functions/refreshBip110Status", {})).status, 403);
  assert.equal((await s.visitor().call("/api/functions/refreshBip110Status", {})).status, 401);
  assert.equal((await a.call("/api/functions/createWeeklyPost", {})).status, 404);
  assert.equal((await s.visitor().call("/api/entities/WeeklyBitcoin")).status, 404);
});

test("the Cron Trigger runs the BIP-110 refresh, and wrangler.jsonc lists exactly that one", async () => {
  const s = site(), asked = [];
  outside.answer = (url, init) => {
    if (url !== "https://api.anthropic.com/v1/messages") return undefined;
    asked.push(JSON.parse(init.body).messages[0].content);
    return reply({ stop_reason: "end_turn", content: [{ type: "text", text: JSON.stringify({ signalRate: 5, summary: "s" }) }] });
  };
  const run = async (cron, when) => { const jobs = []; await worker.scheduled({ cron, scheduledTime: when }, s.env, { waitUntil: (p) => jobs.push(p) }); await Promise.all(jobs); };
  await run(CRONS.BIP110, Date.parse("2026-12-22T11:00:00Z"));
  assert.equal(s.db.raw.prepare("SELECT signalRate FROM bip110_status").get().signalRate, 5);
  await run("0 17 * * 0,3", Date.parse("2026-12-20T17:00:00Z")); // the old weekly slot: nothing runs
  assert.equal(asked.length, 1);
  const config = readJsonc(new URL("../../wrangler.jsonc", import.meta.url));
  assert.deepEqual(config.env.production.triggers.crons, Object.values(CRONS));
  assert.deepEqual(config.triggers.crons, Object.values(CRONS));
});
