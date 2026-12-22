import { test } from "node:test";
import assert from "node:assert/strict";
import { outside, reply, site, worker } from "./site.mjs";
import { cleanWeekly, createWeeklyPost, parseBip110, refreshBip110Status, sundayOf, weeklyPrompt, BIP110_PROMPT } from "../src/weekly.js";
import { CRONS } from "../src/config.js";
import { readJsonc } from "./cloudflare-host.mjs";

const story = (n) => ({ category: "news", title: `Story ${n}`, url: `https://news.example/${n}`, source: "Desk", description: "Why it matters", popup: false });
const fakeLlm = (answers) => { const asked = []; const fn = async (env, params) => { asked.push(params); return answers.shift(); }; fn.asked = asked; return fn; };

test("the week starts on Sunday", () => {
  assert.equal(sundayOf(new Date("2026-12-23T12:00:00Z")), "2026-12-20");
  assert.equal(sundayOf(new Date("2026-12-20T01:00:00Z")), "2026-12-20");
});

test("the model's stories are cleaned: unknown categories become news, no title or no web link is dropped, popups off", () => {
  const out = cleanWeekly({ summary: "x".repeat(400), items: [{ ...story(1), category: "rumour", popup: true }, { ...story(2), title: "" }, { ...story(3), url: "javascript:alert(1)" }, story(4)] });
  assert.equal(out.summary.length, 300);
  assert.deepEqual(out.items.map((i) => i.title), ["Story 1", "Story 4"]);
  assert.equal(out.items[0].category, "news");
  assert.equal(out.items[0].popup, false);
  assert.deepEqual(cleanWeekly(null), { summary: "", items: [] });
});

test("weekly post: made on Sunday with web search, left alone on a second Sunday run, refreshed on Wednesday", async () => {
  const s = site();
  const llm = fakeLlm([{ summary: "Big week", items: [story(1), story(2)] }, { summary: "Midweek", items: [story(3)] }]);
  const sunday = new Date("2026-12-20T17:00:00Z"), wednesday = new Date("2026-12-23T17:00:00Z");
  const made = await createWeeklyPost(s.env, {}, sunday, llm);
  assert.equal(made.items, 2);
  assert.equal(llm.asked[0].add_context_from_internet, true);
  assert.equal(llm.asked[0].prompt, weeklyPrompt("2026-12-20"), "the original prompt");
  assert.deepEqual((await createWeeklyPost(s.env, {}, sunday, llm)).alreadyExists, true);
  assert.equal(llm.asked.length, 1, "no second search on Sunday");
  const refreshed = await createWeeklyPost(s.env, {}, wednesday, llm);
  assert.equal(refreshed.refreshed, true);
  const list = await s.visitor().call("/api/entities/WeeklyBitcoin?sort=-week_of&limit=50");
  assert.equal(list.data.length, 1);
  assert.equal(list.data[0].title, "This Week in Bitcoin — week of 2026-12-20");
  assert.equal(list.data[0].summary, "Midweek");
  assert.equal(list.data[0].items[0].title, "Story 3");
});

test("a refresh that finds nothing keeps the stories already there", async () => {
  const s = site(), llm = fakeLlm([{ summary: "Big week", items: [story(1)] }, { summary: "", items: [] }]);
  await createWeeklyPost(s.env, {}, new Date("2026-12-20T17:00:00Z"), llm);
  assert.equal((await createWeeklyPost(s.env, {}, new Date("2026-12-23T17:00:00Z"), llm)).kept, true);
  assert.equal((await s.visitor().call("/api/entities/WeeklyBitcoin")).data[0].items.length, 1);
});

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

test("only an admin can run the weekly post or the BIP-110 refresh by hand", async () => {
  const s = site(), a = await s.member();
  assert.equal((await a.call("/api/functions/createWeeklyPost", {})).status, 403);
  assert.equal((await a.call("/api/functions/refreshBip110Status", {})).status, 403);
  assert.equal((await s.visitor().call("/api/functions/createWeeklyPost", {})).status, 401);
});

test("the two Cron Triggers run the two old workflows, and wrangler.jsonc lists the same two", async () => {
  const s = site(), asked = [];
  outside.answer = (url, init) => {
    if (url !== "https://api.anthropic.com/v1/messages") return undefined;
    const body = JSON.parse(init.body); asked.push(body.messages[0].content);
    const text = body.messages[0].content.includes("BIP-110") ? JSON.stringify({ signalRate: 5, summary: "s" }) : JSON.stringify({ summary: "w", items: [story(9)] });
    return reply({ stop_reason: "end_turn", content: [{ type: "text", text }] });
  };
  const run = async (cron, when) => { const jobs = []; await worker.scheduled({ cron, scheduledTime: when }, s.env, { waitUntil: (p) => jobs.push(p) }); await Promise.all(jobs); };
  await run(CRONS.BIP110, Date.parse("2026-12-22T11:00:00Z"));
  assert.equal(s.db.raw.prepare("SELECT signalRate FROM bip110_status").get().signalRate, 5);
  await run(CRONS.WEEKLY, Date.parse("2026-12-20T17:00:00Z"));
  assert.equal(s.db.raw.prepare("SELECT week_of FROM weekly_bitcoin").get().week_of, "2026-12-20");
  assert.equal(asked.length, 2);
  const config = readJsonc(new URL("../../wrangler.jsonc", import.meta.url));
  assert.deepEqual(config.env.production.triggers.crons.sort(), Object.values(CRONS).sort());
  assert.deepEqual(config.triggers.crons.sort(), Object.values(CRONS).sort());
});
