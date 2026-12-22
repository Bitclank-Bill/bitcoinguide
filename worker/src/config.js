// Kept out of index.js: a Worker's main module may export only its handlers.
export const BODY_MAX = 64 * 1024;
// The two Base44 workflows, as Cron Triggers (UTC). wrangler.jsonc lists the same two (a test checks).
export const CRONS = {
  BIP110: "0 11,23 * * *", // "BIP-110 Status Refresh": 06:00 and 18:00 America/Cancun (UTC-5 all year)
  WEEKLY: "0 17 * * 0,3", // "This Week in Bitcoin": Sunday and Wednesday 09:00 America/Vancouver in winter (10:00 in summer)
};
