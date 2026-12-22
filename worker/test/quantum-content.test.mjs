import { test } from "node:test";
import assert from "node:assert/strict";
import * as content from "../../src/content/quantum.js";

// The Quantum page's facts live in one plain file. A fact must never point at a source that isn't there, and a source
// nobody uses is a leftover.
const { SOURCES, SOURCE_GROUPS, SECTIONS, BLOCKS, HASHSTONE, QUANTUM_SEARCH, EXPOSED, NEWS } = content;
const cited = [];
const walk = (v, key) => {
  if (Array.isArray(v)) { if (/src$/i.test(key)) cited.push(...v); else v.forEach((x) => walk(x, "")); }
  else if (v && typeof v === "object") Object.entries(v).forEach(([k, x]) => walk(x, k));
};
for (const [name, value] of Object.entries(content)) if (!name.startsWith("SOURCE")) walk(value, name);

test("quantum: every source a fact names exists, and every source is used", () => {
  assert.deepEqual([...new Set(cited)].filter((k) => !SOURCES[k]), []);
  assert.deepEqual(Object.keys(SOURCES).filter((k) => !cited.includes(k)), []);
});

test("quantum: sources are https, listed once, and in a group that shows", () => {
  const urls = Object.values(SOURCES).map((s) => s.url), groups = SOURCE_GROUPS.map((g) => g.key);
  assert.equal(new Set(urls).size, urls.length);
  for (const s of Object.values(SOURCES)) {
    assert.match(s.url, /^https:\/\//);
    assert.doesNotMatch(s.url, /[?&](utm_|ref=|a=|s=)/);
    assert.ok(groups.includes(s.group), s.label);
    assert.ok(s.label && s.by);
  }
});

test("quantum: ids are unique, search leads only to real ones, and dated items carry a source", () => {
  const ids = [...SECTIONS, ...BLOCKS, ...HASHSTONE.parts].map((s) => s.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const s of QUANTUM_SEARCH) assert.ok(s.id === "" || ids.includes(s.id), s.title);
  for (const n of NEWS) assert.ok(n.src.length, n.title);
  // every named view has a date and a source, and the path to activation has exactly one "now"
  for (const p of HASHSTONE.people.sides.flatMap((s) => s.people)) assert.ok(p.when && p.src.length, p.who);
  assert.equal(HASHSTONE.path.steps.filter((s) => s.state === "now").length, 1);
  assert.ok(EXPOSED.low < EXPOSED.high);
});
