# AGENTS.md

## Project

The Bitcoin Guide (bitcoinguide.app). Owned by Billy: keep changes to what was asked, and keep the site's look (Look C, Cypherpunk Terminal, chosen 22 Dec) and
wording exactly as they are. It was built on Base44 and moved to Cloudflare in December 2026; nothing here uses Base44
any more, and nothing should call a Base44 address (the one exception is `scripts/media-to-r2.mjs`, a one-time copy of
the videos and reading PDFs Base44 still hosts).

## Stack

- `src/`: the React site (Vite, Tailwind, shadcn/ui). Pages talk only to `src/api/client.js`, which keeps the call
  shapes the pages always used (`api.auth.*`, `api.entities.<Name>.*`, `api.functions.invoke`, `api.integrations.Core.*`).
- `worker/src/`: one Cloudflare Worker. It serves the built site (`dist/`) and the API under `/api`:
  - `index.js` router, and `scheduled()` for the Cron Trigger (BIP-110 refresh).
  - `accounts.js`, `session.js`, `guard.js`, `mail.js`: email + password accounts with a mailed 6-digit code,
    password reset by link, cookie sessions and sign-in limits (the My Go-To way, `../go-to-hands`).
  - `routes.js`: the old Base44 functions (`/api/functions/<name>`), the entities (`/api/entities/<Name>`) with who may
    read and write each, mail-to-self, uploads, and R2 serving for `/media/*` and `/files/*`.
  - `btcpay.js` (BTCPay Greenfield, signed webhook at `/api/btcpay/webhook`), `speed.js` (debate checkouts),
    `llm.js` (Claude, model `claude-sonnet-5-5`, for InvokeLLM; prompts unchanged), `bip110.js`, `linkpreview.js`,
    `github-issues.js`.
- `worker/migrations/`: the D1 tables. Add a new numbered file; never edit one that has been applied.
- `pdf-guides/` + `scripts/build-pdfs.mjs`: the 15 PDF guides, made by `npm run build` into `public/guides/`.
- `public/assets/images/`: every picture the site shows (from the Base44 asset pack).
- `obl-video/` + `scripts/obl-video.mjs`: the Ooga Booga Land film, built in when `SHOW_OBL_VIDEO` is on (default)
  and the files are there; `SHOW_OBL_VIDEO=false` leaves it out entirely.
- `wrangler.jsonc`: top level is this computer; `env.production` is bitcoinguide.app.
- `checks/`, `entropylab-fix/`, `fud-patrol-release/`: side work kept from the export, not part of the site build.

## Commands

- `npm run try`: build, local D1, mail catcher (mail lands in `untracked/mail/`), site on http://localhost:8797.
- `npm test`: Worker unit tests (node:test, real SQL over node:sqlite, every outside service stood in).
- `npm run test:browser`: Playwright smoke test over every page against `wrangler dev` (holds the shared browser lock).
- `npm run build`: PDFs, then the Vite build into `dist/`.
- `npm run deploy:production`: only Billy runs this. It checks `scripts/ready.mjs`, a clean tree and the tests first.

## Rules

- Secrets are set only by Billy with `npx wrangler secret put NAME --env production`; never write a value anywhere.
  Names: ANTHROPIC_API_KEY, BTCPAY_HOST, BTCPAY_STORE_ID, BTCPAY_API_KEY, BTCPAY_WEBHOOK_SECRET, SPEED_SECRET_KEY,
  and optionally GITHUB_TOKEN (without it the EntropyLab issue openers answer "turned off").
- Don't deploy, push or create Cloudflare resources unless Billy asks.
- Run `npm test` before finishing a Worker change, and the browser test when pages change.
