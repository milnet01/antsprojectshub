// Calendar days in this machine's time zone, for the private stats dashboard. A 24-hour block is
// not a day to a reader: eight in the evening is "yesterday" by the next morning.

const DAY = 86400000;
const two = (n) => String(n).padStart(2, "0");

/** The local calendar day of a time, YYYY-MM-DD. Built from its parts, not from a locale's format. */
export function localDay(at = Date.now()) {
  const d = new Date(at);
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
}

/**
 * Calendar days from `iso` to `now`, or null without a date. Never negative: the builds watch
 * reads a release newer than the full run's `now`, and that is "today", not "-1 days ago".
 */
export function daysSince(iso, now) {
  return iso ? Math.max(0, (Date.parse(localDay(now)) - Date.parse(localDay(Date.parse(iso)))) / DAY) : null;
}
