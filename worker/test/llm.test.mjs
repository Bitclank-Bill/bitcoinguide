import { test } from "node:test";
import assert from "node:assert/strict";
import { outside, reply, site } from "./site.mjs";
import { LIMITS, MODEL, parseJsonText, strictSchema } from "../src/llm.js";

/** A pretend Messages API: what was sent, and the answer to give. */
const fakeAnthropic = (answer) => {
  const sent = [];
  outside.answer = (url, init) => {
    if (url !== "https://api.anthropic.com/v1/messages") return undefined;
    sent.push({ headers: init.headers, body: JSON.parse(init.body) });
    return typeof answer === "function" ? answer(sent.length) : answer;
  };
  return sent;
};
const text = (t, stop = "end_turn") => reply({ stop_reason: stop, content: [{ type: "text", text: t }] });

test("a plain prompt goes to Claude Sonnet 5.5 as it is, with the key from the secret, and the text comes back", async () => {
  const s = site(), sent = fakeAnthropic(text("Bitcoin is money."));
  const r = await (await s.member()).call("/api/integrations/llm", { prompt: "SITE KNOWLEDGE\n\nQuestion: what is bitcoin?" });
  assert.equal(r.status, 200);
  assert.equal(r.data.result, "Bitcoin is money.");
  assert.equal(sent[0].body.model, MODEL);
  assert.equal(MODEL, "claude-sonnet-5-5");
  assert.equal(sent[0].body.messages[0].content, "SITE KNOWLEDGE\n\nQuestion: what is bitcoin?", "the prompt is not changed");
  assert.equal(sent[0].headers["x-api-key"], "test-anthropic");
  assert.equal(sent[0].body.tools, undefined);
  assert.equal(sent[0].body.output_config, undefined);
});

test("a schema asks for structured output and the object comes back parsed", async () => {
  const s = site(), sent = fakeAnthropic(text(JSON.stringify({ fallacies: ["strawman"], unsupported_premises: [], validity_score: 40, suggestion: "Cite it." })));
  const schema = { type: "object", properties: { fallacies: { type: "array", items: { type: "string" } }, unsupported_premises: { type: "array", items: { type: "string" } }, validity_score: { type: "number" }, suggestion: { type: "string" } } };
  const r = await (await s.member()).call("/api/integrations/llm", { prompt: "Analyze this argument. Return only the JSON.", response_json_schema: schema });
  assert.deepEqual(r.data.result.fallacies, ["strawman"]);
  const format = sent[0].body.output_config.format;
  assert.equal(format.type, "json_schema");
  assert.equal(format.schema.additionalProperties, false);
  assert.deepEqual(format.schema.required, ["fallacies", "unsupported_premises", "validity_score", "suggestion"]);
});

test("add_context_from_internet turns on web search, and JSON is read from the text (also after a paused turn)", async () => {
  const s = site(), sent = fakeAnthropic((n) => (n === 1 ? reply({ stop_reason: "pause_turn", content: [{ type: "server_tool_use", id: "s1", name: "web_search", input: {} }] }) : text('Here you go:\n```json\n{"summary":"ok","items":[]}\n```')));
  const r = await (await s.member()).call("/api/integrations/llm", { prompt: "Find the news", add_context_from_internet: true, response_json_schema: { type: "object", properties: { summary: { type: "string" } } } });
  assert.deepEqual(r.data.result, { summary: "ok", items: [] });
  assert.equal(sent[0].body.tools[0].type, "web_search_20260318");
  assert.equal(sent[0].body.output_config, undefined, "no structured output beside web search");
  assert.equal(sent.length, 2);
  assert.equal(sent[1].body.messages[1].role, "assistant", "the paused turn is sent back to continue");
});

test("no key: a clear 503; an error or a refusal from the API: a short message, never the key", async () => {
  const none = site({ ANTHROPIC_API_KEY: "" });
  fakeAnthropic(text("unused"));
  assert.equal((await (await none.member()).call("/api/integrations/llm", { prompt: "hi" })).status, 503);
  const s = site();
  fakeAnthropic(reply({ type: "error", error: { type: "overloaded_error" } }, 529));
  const r = await (await s.member()).call("/api/integrations/llm", { prompt: "hi" });
  assert.equal(r.status, 502);
  assert.doesNotMatch(r.text, /test-anthropic/);
  fakeAnthropic(reply({ stop_reason: "refusal", content: [] }));
  assert.equal((await (await s.member()).call("/api/integrations/llm", { prompt: "hi" })).status, 422);
});

test("signed-in only, a limit per person per hour, and empty or huge prompts refused", async () => {
  const s = site();
  fakeAnthropic(text("ok"));
  assert.equal((await s.visitor().call("/api/integrations/llm", { prompt: "hello" })).code, "auth_required");
  const m = await s.member();
  for (let i = 0; i < LIMITS.PER_USER_HOUR; i++) assert.equal((await m.call("/api/integrations/llm", { prompt: `q${i}` })).status, 200);
  assert.equal((await m.call("/api/integrations/llm", { prompt: "one more" })).code, "rate_limited");
  const other = await s.member();
  assert.equal((await other.call("/api/integrations/llm", { prompt: "members count apart" })).status, 200);
  assert.equal((await other.call("/api/integrations/llm", { prompt: "   " })).status, 400);
  assert.equal((await other.call("/api/integrations/llm", { prompt: "x".repeat(30000) })).status, 413);
});

test("the site-wide daily cap stops everyone", async () => {
  const s = site({ LLM_DAILY_CAP: "2" });
  fakeAnthropic(text("ok"));
  assert.equal((await (await s.member()).call("/api/integrations/llm", { prompt: "a" })).status, 200);
  assert.equal((await (await s.member()).call("/api/integrations/llm", { prompt: "b" })).status, 200);
  assert.equal((await (await s.member()).call("/api/integrations/llm", { prompt: "c" })).code, "rate_limited");
});

test("helpers: closed schemas and lenient JSON reading", () => {
  const s = strictSchema({ type: "object", properties: { a: { type: "object", properties: { b: { type: "string" } } }, c: { type: "array", items: { type: "object", properties: { d: { type: "number" } } } } } });
  assert.equal(s.properties.a.additionalProperties, false);
  assert.equal(s.properties.c.items.additionalProperties, false);
  assert.deepEqual(parseJsonText('noise {"x":1} noise'), { x: 1 });
  assert.throws(() => parseJsonText("no json here"));
});
