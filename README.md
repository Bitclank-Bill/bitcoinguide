# The Bitcoin Guide

The site at https://bitcoinguide.app: a Cloudflare Worker serving the built React site, with D1 for data, R2 for
uploads and media, Cloudflare Email Sending for mail, and two Cron Triggers.

## Run it on this computer

```bash
npm install
npm run try        # http://localhost:8797, mail goes to files in untracked/mail/
```

With `npm run try` running, `npm run dev` gives Vite's quick reloads on its own port and sends `/api`, `/media` and
`/files` to it.

## Check it

```bash
npm test               # the Worker's routes
npm run test:browser   # every page in a real browser
```

## Put it online

See `AGENTS.md` for the layout and the list of secrets. The first deploy's steps are in the handoff notes (DEPLOY.md).
After that: `npm run deploy:production`.
