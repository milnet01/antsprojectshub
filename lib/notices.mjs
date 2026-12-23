// Which of the dashboard's faults to pop up as desktop notices, and how soon to run again after
// a run that read nothing, for serve.mjs.

// Was the thing an alarm is about read this time? Its key is the kind, the repo, then the commit
// or tag (buildAlarms() in stats.mjs). A repo missing from the list failed to load whole, and a
// push that could not be read raises no alarm either.
function wasRead(key, repos) {
  const [kind, repo] = key.split(":");
  const r = repos.find((x) => x.repo === repo);
  return Boolean(r && (kind !== "ci" || (r.push && !r.push.error)));
}

/**
 * The alarms to announce, and the keys to hold for the next run. `held` is what the last run
 * returned, or null on the first: that one announces nothing, since a restart must not replay
 * every known fault. A key whose repo was not read this time is held on, so a failed read does
 * not make an old fault new again.
 */
export function newNotices(held, alarms, repos = []) {
  const keys = new Set(alarms.map((a) => a.key));
  const fresh = held ? alarms.filter((a) => !held.has(a.key)) : [];
  for (const key of held || []) if (!wasRead(key, repos)) keys.add(key);
  return { fresh, held: keys };
}

/** Text as a notice's body, which desktops read as markup. A commit message can hold any of these. */
export const noticeText = (text) => String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Minutes to wait after `failures` runs in a row that read nothing: 5, doubling up to an hour. */
export const retryMinutes = (failures) => Math.min(5 * 2 ** (failures - 1), 60);
