// "This Week in Bitcoin" (base44/functions/createWeeklyPost) and the BIP-110 signalling numbers
// (fetchBip110Signaling, refreshBip110Status). The prompts are the originals; the cron in index.js runs them as the two
// Base44 workflows did.
import { find, insert, update } from "./db.js";
import { invokeLLM } from "./llm.js";

const CATEGORIES = ["hot_topic", "news", "x_post", "other"];

/** This week's Sunday (UTC), "YYYY-MM-DD". */
export const sundayOf = (now = new Date()) => { const d = new Date(now); d.setUTCDate(d.getUTCDate() - d.getUTCDay()); return d.toISOString().split("T")[0]; };

/** The model's answer as a post: unknown categories become news, missing titles or URLs are dropped, lengths capped. */
export const cleanWeekly = (result) => ({
  summary: String(result?.summary || "").slice(0, 300),
  items: Array.isArray(result?.items) ? result.items.map((it) => ({
    category: CATEGORIES.includes(it?.category) ? it.category : "news",
    title: String(it?.title || "").slice(0, 200),
    url: /^https?:\/\//i.test(String(it?.url || "")) ? String(it.url) : "",
    source: String(it?.source || ""),
    description: String(it?.description || "").slice(0, 500),
    popup: false,
  })).filter((it) => it.title && it.url) : [],
});

export const weeklyPrompt = (weekOf) => `You are a Bitcoin news curator. Search the web for the most important Bitcoin (BTC) news stories from THIS WEEK (the week leading up to ${weekOf}).

Return a JSON object with:
- "summary": one concise sentence (max 220 chars) summarizing the week's Bitcoin market narrative.
- "items": an array of 6 to 8 of the most notable stories. Each item must have:
  - "category": one of "hot_topic", "news", "x_post", or "other" (use "hot_topic" for the 1-2 biggest market-moving stories, "x_post" for notable analyst/CEO quotes or social posts, "news" for the rest)
  - "title": a clear headline (no quotes, no trailing period)
  - "url": the direct source URL of the story
  - "source": the outlet or handle (e.g. "CoinDesk", "CNBC", "@saylor")
  - "description": 1-2 sentences explaining the story and why it matters (max 320 chars)
  - "popup": false

Prioritize: major price moves, ETF flows, regulatory/government news, corporate treasury activity, mining/energy, and notable analyst commentary. Use real, verifiable stories and real URLs from this week only. Do not invent stories or URLs.`;

const WEEKLY_SCHEMA = {
  type: "object",
  properties: {
    summary: { type: "string" },
    items: { type: "array", items: { type: "object", properties: { category: { type: "string", enum: CATEGORIES }, title: { type: "string" }, url: { type: "string" }, source: { type: "string" }, description: { type: "string" }, popup: { type: "boolean" } }, required: ["category", "title", "url", "source", "description"] } },
  },
  required: ["summary", "items"],
};

const fetchWeeklyItems = async (env, weekOf, llm) => cleanWeekly(await llm(env, { prompt: weeklyPrompt(weekOf), add_context_from_internet: true, response_json_schema: WEEKLY_SCHEMA }));

/**
 * Sunday: make this week's post, or leave a filled one alone. Other days (Wednesday): refresh it with the latest news.
 * `date` overrides the week (a manual refresh). `llm`: for tests.
 */
export const createWeeklyPost = async (env, { date } = {}, now = new Date(), llm = invokeLLM) => {
  const weekOf = date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : sundayOf(now);
  const title = `This Week in Bitcoin — week of ${weekOf}`;
  const isSunday = now.getUTCDay() === 0;
  const post = (await find(env.DB, "WeeklyBitcoin", { week_of: weekOf }, { limit: 1 }))[0];
  if (post) {
    const hasItems = (post.items || []).length > 0;
    if (hasItems && isSunday) return { ok: true, alreadyExists: true, id: post.id };
    const items = await fetchWeeklyItems(env, weekOf, llm);
    if (!items.items.length && hasItems) return { ok: true, kept: true, id: post.id };
    const updated = await update(env.DB, "WeeklyBitcoin", post.id, { title, summary: items.summary, items: items.items });
    return { ok: true, updated: true, id: updated.id, items: items.items.length, refreshed: hasItems };
  }
  const items = await fetchWeeklyItems(env, weekOf, llm);
  const created = await insert(env.DB, "WeeklyBitcoin", { week_of: weekOf, title, summary: items.summary, items: items.items });
  return { ok: true, id: created.id, items: items.items.length };
};

// ── BIP-110 ──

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
