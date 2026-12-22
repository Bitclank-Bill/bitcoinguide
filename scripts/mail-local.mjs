// The mail of this computer: nothing is sent. The app posts each mail here (MAIL_LOCAL in wrangler.jsonc) and it becomes a file in untracked/mail/.
import { createServer } from "node:http";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
export const MAIL_PORT = 8798;
export const catchMail = (dir, { port = MAIL_PORT, say = () => {} } = {}) => new Promise((done, fail) => {
  let n = 0; mkdirSync(dir, { recursive: true });
  const server = createServer((req, res) => {
    let body = ""; req.on("data", (d) => { if (body.length < 20000) body += d; });
    req.on("end", () => {
      try {
        const m = JSON.parse(body), file = join(dir, `${new Date().toISOString().replace(/[:.]/g, "-")}-${++n}.txt`);
        writeFileSync(file, `To: ${m.to}\nSubject: ${m.subject}\n\n${m.text}\n`); say(`Mail for ${m.to}: ${file}`); res.end("ok");
      } catch { res.statusCode = 400; res.end(); }
    });
  });
  server.on("error", fail); server.listen(port, "127.0.0.1", () => done(server));
});
