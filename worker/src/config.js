// Kept out of index.js: a Worker's main module may export only its handlers.
export const BODY_MAX = 64 * 1024;
// The Base44 workflow still in use, as a Cron Trigger (UTC). wrangler.jsonc lists the same (a test checks). The other
// one, This Week in Bitcoin, went with its page.
export const CRONS = {
  BIP110: "0 11,23 * * *", // "BIP-110 Status Refresh": 06:00 and 18:00 America/Cancun (UTC-5 all year)
};
