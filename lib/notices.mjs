// Which of the dashboard's faults to pop up as desktop notices, and how soon to run again after
// a run that read nothing, for serve.mjs.

// An alarm's key is the kind, the repo, then the commit or tag (buildAlarms() in stats.mjs). A
// failed build is read from the repo's push, everything else from the repo itself.
const source = (kind, repo) => `${kind === "ci" ? "ci" : "repo"}:${repo}`;
const sourceOf = (key) => source(...key.split(":"));
// Marks in `held` a source that has been read at least once. No alarm's key starts so.
const SEEN = "seen:";

// What of these repos was read. A repo missing from the list failed to load whole, and a push
// that could not be read raises no alarm either.
const sourcesRead = (repos) =>
  new Set(repos.flatMap((r) => [source("repo", r.repo), ...(r.push && !r.push.error ? [source("ci", r.repo)] : [])]));

/**
 * The alarms to announce, and the keys to hold for the next run. `held` is what the last run
 * returned, or null on the first: that one announces nothing, since a restart must not replay
 * every known fault. A repo first read later is the same: its faults are only recorded. A key
 * whose repo was not read this time is held on, so a failed read does not make an old fault new
 * again.
 */
export function newNotices(held, alarms, repos = []) {
  const keys = new Set(alarms.map((a) => a.key));
  const fresh = held ? alarms.filter((a) => !held.has(a.key) && held.has(SEEN + sourceOf(a.key))) : [];
  const read = sourcesRead(repos);
  for (const source of read) keys.add(SEEN + source);
  for (const key of held || []) if (key.startsWith(SEEN) || !read.has(sourceOf(key))) keys.add(key);
  return { fresh, held: keys };
}

/** Text as a notice's body, which desktops read as markup. A commit message can hold any of these. */
export const noticeText = (text) => String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Minutes to wait after `failures` runs in a row that read nothing: 5, doubling up to an hour. */
export const retryMinutes = (failures) => Math.min(5 * 2 ** (failures - 1), 60);
