// A D1 stand-in over node:sqlite, so the SQL a test runs is the SQL the migration made, run for real; and a JSONC reader
// for wrangler.jsonc. From My Go-To (go-to-hands/worker/test/cloudflare-host.mjs), without its module hooks.
import { readFileSync, readdirSync } from "node:fs";
// node:sqlite says it is experimental once per process; nothing else in these checks prints, so keep it that way.
const emit = process.emitWarning;
process.emitWarning = (warning, ...rest) => (String(warning).includes("SQLite") ? undefined : emit.call(process, warning, ...rest));
const { DatabaseSync } = await import("node:sqlite");

/** A D1 database in memory with every migration in `dir` applied in order: prepare/bind/first/all/run and batch. */
export const memoryD1 = (dir) => {
  const db = new DatabaseSync(":memory:");
  db.exec("PRAGMA foreign_keys = ON");
  for (const file of readdirSync(dir).filter((name) => name.endsWith(".sql")).sort()) db.exec(readFileSync(new URL(file, dir), "utf8"));
  const statement = (sql, values = []) => ({
    sql, values,
    bind: (...next) => statement(sql, next),
    first: async (column) => { const row = db.prepare(sql).get(...values); return row === undefined ? null : column ? row[column] : { ...row }; },
    all: async () => ({ results: db.prepare(sql).all(...values).map((row) => ({ ...row })) }),
    run: async () => { const info = db.prepare(sql).run(...values); return { meta: { changes: Number(info.changes) } }; },
    now: () => { const st = db.prepare(sql); if (/\bRETURNING\b/i.test(sql)) { const results = st.all(...values).map((r) => ({ ...r })); return { results, meta: { changes: results.length } }; } return { results: [], meta: { changes: Number(st.run(...values).changes) } }; },
  });
  // Unlike a plain loop with awaits, a batch here runs in one go, as D1 runs it: nothing else gets in between, so two
  // batches started together (two contractors, one day) are tried one after the other.
  return {
    raw: db,
    prepare: (sql) => statement(sql),
    // D1 runs a batch as one transaction: all of it or none.
    batch: async (statements) => {
      db.exec("BEGIN");
      try {
        const out = [];
        for (const s of statements) out.push(s.now());
        db.exec("COMMIT");
        return out;
      } catch (error) { db.exec("ROLLBACK"); throw error; }
    },
  };
};

/** A JSONC file (wrangler's configs) as data: comments and trailing commas dropped, strings kept exactly. */
export const readJsonc = (url) => readJsoncText(readFileSync(url, "utf8"));
export const readJsoncText = (source) => {
  let out = "", i = 0;
  while (i < source.length) {
    const c = source[i];
    if (c === '"') {
      let j = i + 1;
      while (source[j] !== '"') j += source[j] === "\\" ? 2 : 1;
      out += source.slice(i, j + 1); i = j + 1;
    } else if (c === "/" && source[i + 1] === "/") { while (i < source.length && source[i] !== "\n") i++; }
    else if (c === "/" && source[i + 1] === "*") { i = source.indexOf("*/", i + 2) + 2; }
    else { out += c; i++; }
  }
  return JSON.parse(out.replace(/,(\s*[}\]])/g, "$1"));
};
