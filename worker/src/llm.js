// What Base44's Core.InvokeLLM did, on the Anthropic Messages API (fetch from the Worker; the key is the secret
// ANTHROPIC_API_KEY). The prompts stay exactly as the pages and functions write them:
//   prompt                     the whole prompt, sent as the user's message
//   response_json_schema       answer as an object of that shape (structured output)
//   add_context_from_internet  let the model search the web (the web search server tool)
// POST /api/integrations/llm is counted per person (or per place, when nobody is signed in) and for the whole site.
import { json, refusal } from "./http.js";
import { bump } from "./guard.js";

export const MODEL = "claude-sonnet-5-5";
const API = "https://api.anthropic.com/v1/messages";
export const PROMPT_MAX = 24000;
export const LIMITS = { PER_USER_HOUR: 30, SITE_DAY: 1000 };

/** A JSON schema the API accepts for structured output: every object closed (additionalProperties false). */
export const strictSchema = (s) => {
  if (!s || typeof s !== "object") return s;
  if (Array.isArray(s)) return s.map(strictSchema);
  const out = {};
  for (const [k, v] of Object.entries(s)) out[k] = k === "properties" ? Object.fromEntries(Object.entries(v).map(([p, d]) => [p, strictSchema(d)])) : k === "items" ? strictSchema(v) : v;
  if (out.type === "object") { out.additionalProperties = false; if (out.properties && !out.required) out.required = Object.keys(out.properties); }
  return out;
};

/** The JSON object in a model's text: the whole text, else a ```json block, else the outermost {...}. */
export const parseJsonText = (text) => {
  const t = String(text || "").trim();
  const tries = [t, /```(?:json)?\s*([\s\S]*?)```/i.exec(t)?.[1], t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1)];
  for (const x of tries) { if (!x) continue; try { return JSON.parse(x); } catch { /* next */ } }
  throw new Error("The model's answer was not JSON");
};

/**
 * One call. Returns a string, or the parsed object when a schema was given. With web search the answer can't also be
 * held to a schema by the API (search results bring citations), so the schema goes into the prompt and the JSON is
 * read from the text. `fetchImpl`: for tests.
 */
export const invokeLLM = async (env, { prompt, response_json_schema: schema, add_context_from_internet: web }, fetchImpl = fetch) => {
  if (!env.ANTHROPIC_API_KEY) throw Object.assign(new Error("The AI isn't set up yet (ANTHROPIC_API_KEY)."), { status: 503 });
  const content = web && schema ? `${prompt}\n\nAnswer with only a JSON object matching this JSON schema, and nothing else:\n${JSON.stringify(schema)}` : prompt;
  const body = {
    model: MODEL,
    max_tokens: 16000,
    messages: [{ role: "user", content }],
    // On a refusal the API retries on the fallback model it picks for that kind of refusal.
    fallbacks: "default",
    ...(web ? { tools: [{ type: "web_search_20260318", name: "web_search", max_uses: 5 }] } : {}),
    ...(schema && !web ? { output_config: { format: { type: "json_schema", schema: strictSchema(schema) } } } : {}),
  };
  const headers = { "x-api-key": env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01", "anthropic-beta": "server-side-fallback-2026-07-01", "content-type": "application/json" };
  let res, data;
  // A long web search can pause the turn; send it back to continue, a few times at most.
  for (let round = 0; round < 4; round++) {
    res = await fetchImpl(API, { method: "POST", headers, body: JSON.stringify(body) });
    data = await res.json().catch(() => ({}));
    if (!res.ok) throw Object.assign(new Error(`The AI is unavailable right now (${res.status}).`), { status: 502, detail: data?.error?.type });
    if (data.stop_reason !== "pause_turn") break;
    body.messages = [...body.messages.slice(0, 1), { role: "assistant", content: data.content }];
  }
  if (data.stop_reason === "refusal") throw Object.assign(new Error("The AI declined to answer that."), { status: 422 });
  const text = (data.content || []).filter((b) => b.type === "text").map((b) => b.text).join("").trim();
  if (!schema) return text;
  return parseJsonText(text);
};

/** POST /api/integrations/llm { prompt, response_json_schema?, add_context_from_internet? } → { result }. */
export const llmRoute = async ({ env, db, body, me, now }, fetchImpl = fetch) => {
  // Only the debate tools ask from the page now (the public AI FAQ page was removed), and those are for signed-in members.
  if (!me) return refusal("auth_required", 401, "Sign in to use the AI tools");
  const prompt = typeof body.prompt === "string" ? body.prompt : "";
  if (!prompt.trim()) return refusal("prompt_required", 400, "prompt required");
  if (prompt.length > PROMPT_MAX) return refusal("prompt_too_long", 413, "That question is too long");
  if (!(await bump(db, "llm-user", me.id, LIMITS.PER_USER_HOUR, 3600000, now))) return refusal("rate_limited", 429, "You've asked a lot this hour. Try again later.", { retryAfter: 3600 });
  if (!(await bump(db, "llm-site", "*", Number(env.LLM_DAILY_CAP) || LIMITS.SITE_DAY, 86400000, now))) return refusal("rate_limited", 429, "The AI has answered all it can today. Try again tomorrow.", { retryAfter: 3600 });
  const schema = body.response_json_schema && typeof body.response_json_schema === "object" ? body.response_json_schema : undefined;
  try {
    return json({ result: await invokeLLM(env, { prompt, response_json_schema: schema, add_context_from_internet: !!body.add_context_from_internet }, fetchImpl) });
  } catch (e) {
    return refusal("llm_failed", e.status || 502, e.message);
  }
};
