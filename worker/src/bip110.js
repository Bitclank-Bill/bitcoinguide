// The BIP-110 signalling numbers (base44/functions/fetchBip110Signaling, refreshBip110Status). The prompt is the
// original; the cron in index.js runs the refresh as the Base44 workflow did.
import { find, insert, update } from "./db.js";
import { invokeLLM } from "./llm.js";

export const BIP110_PROMPT =
  "Look up the current live BIP-110 (also called RDTS) Bitcoin soft fork miner signaling status. " +
  "Primary source: https://bip110.org/monitor (live signaling counter). Also cross-check wickedsmartbitcoin.com/bip110_signaling and BGeometrics api.bitcoin-data.com. " +
  "Return the current values for the ongoing 2016-block difficulty period: " +
  "signalRate (% of blocks signaling so far this period), signalingBlocks (blocks signaling this period), " +
  "periodBlocks (total blocks mined so far this period), blocksLeft (blocks remaining in the period), " +
  "daysLeft (approx days remaining), periodProgress (% of the period elapsed), " +
  "signalsNeeded (more signals required to reach the 1109/2016 lock-in threshold). " +
  "Also write a one-sentence summary of what BIP-110 is and its current activation status. " +
  "Use the most recent data available on the web right now.";

const BIP110_SCHEMA = { type: "object", properties: { signalRate: { type: "number" }, signalingBlocks: { type: "number" }, periodBlocks: { type: "number" }, blocksLeft: { type: "number" }, daysLeft: { type: "number" }, periodProgress: { type: "number" }, signalsNeeded: { type: "number" }, summary: { type: "string" } } };

const num = (v) => { const n = Number(v); return Number.isFinite(n) ? n : 0; };
/** The model's numbers as a row: anything not a finite number becomes 0, as before; the summary is text, capped. */
export const parseBip110 = (d) => ({
  signalRate: num(d?.signalRate), signalingBlocks: num(d?.signalingBlocks), periodBlocks: num(d?.periodBlocks), blocksLeft: num(d?.blocksLeft),
  daysLeft: num(d?.daysLeft), periodProgress: num(d?.periodProgress), signalsNeeded: num(d?.signalsNeeded),
  summary: typeof d?.summary === "string" ? d.summary.slice(0, 600) : "", sourceUrl: "https://bip110.org/monitor",
});

export const refreshBip110Status = async (env, llm = invokeLLM) => {
  const payload = parseBip110(await llm(env, { prompt: BIP110_PROMPT, add_context_from_internet: true, response_json_schema: BIP110_SCHEMA }));
  const existing = await find(env.DB, "Bip110Status", {}, { limit: 1 });
  if (existing.length) await update(env.DB, "Bip110Status", existing[0].id, payload);
  else await insert(env.DB, "Bip110Status", payload);
  return { ok: true, ...payload };
};

export const fetchBip110Signaling = async (env) => {
  const latest = (await find(env.DB, "Bip110Status", {}, { sort: "-updated_date", limit: 1 }))[0];
  if (!latest) return { ok: false, empty: true };
  return {
    ok: true, signalRate: latest.signalRate, signalingBlocks: latest.signalingBlocks, periodBlocks: latest.periodBlocks, blocksLeft: latest.blocksLeft,
    daysLeft: latest.daysLeft, periodProgress: latest.periodProgress, signalsNeeded: latest.signalsNeeded, summary: latest.summary, sourceUrl: latest.sourceUrl,
    updatedDate: latest.updated_date, lockInThreshold: 1109, lockInPeriodBlocks: 2016, thresholdPct: 55,
  };
};
