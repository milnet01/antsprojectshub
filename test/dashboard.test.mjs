// What the stats dashboard says when a read fails: "no data", never zero, in the store and on the
// page. GitHub and openSUSE are stand-ins here; nothing in this file leaves the machine or
// touches .stats/.

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dir = mkdtempSync(join(tmpdir(), "aph-dash-"));
process.on("exit", () => rmSync(dir, { recursive: true, force: true }));
// Both are read when the modules load: a token, so no real login is looked for, and the folder
// of the backup records.
process.env.GITHUB_TOKEN = "stand-in";
process.env.XDG_STATE_HOME = dir;

const stats = await import("../stats.mjs");
const { openStore, closeStore, saveRun, loadHistory } = await import("../lib/store.mjs");

const DAY = 86400000;
const NOW = Date.now();
const iso = (daysAgo) => new Date(NOW - daysAgo * DAY).toISOString();

// ---------------------------------------------------------------- a stand-in GitHub

const release = (tag, files, over = {}) => ({
  tag_name: tag,
  html_url: `https://github.com/me/app/releases/${tag}`,
  published_at: iso(30),
  assets: files.map((name) => ({ name, download_count: 1 })),
  ...over,
});
const ANSWERS = {
  "/repos/me/app": { stargazers_count: 7, forks_count: 2, subscribers_count: 3, open_issues_count: 5, default_branch: "main", pushed_at: iso(1) },
  "/repos/me/app/releases": [release("v1.0.0", ["app.AppImage"])],
  "/repos/me/app/issues": [
    { number: 1, title: "Bug", html_url: "u1", user: { login: "visitor" } },
    { number: 2, title: "Patch", html_url: "u2", user: { login: "visitor" }, pull_request: {} },
  ],
  "/repos/me/app/commits/main": { sha: "aaa", html_url: "c", commit: { message: "m", committer: { date: iso(1) } } },
  "/repos/me/app/actions/runs": { workflow_runs: [] },
  "/repos/me/app/traffic/views": { count: 10, uniques: 4, views: [] },
  "/repos/me/app/traffic/clones": { count: 6, uniques: 3, clones: [] },
  "/repos/me/app/traffic/popular/referrers": [],
  "/repos/me/app/traffic/popular/paths": [],
};
// `fail` maps a path to the status it answers with instead.
function github(t, fail = {}, answers = {}, headers = {}) {
  t.mock.method(globalThis, "fetch", async (url) => {
    const { pathname, searchParams } = new URL(url);
    if (fail[pathname]) return new Response("{}", { status: fail[pathname], headers });
    let body = { ...ANSWERS, ...answers }[pathname];
    if (body === undefined) return new Response("{}", { status: 404 });
    const page = Number(searchParams.get("page")) || 1;
    const per = Number(searchParams.get("per_page")) || 30;
    if (Array.isArray(body)) body = body.slice((page - 1) * per, page * per);
    return new Response(JSON.stringify(body), { status: 200 });
  });
}
const project = { slug: "app", name: "App", repo: "me/app", platforms: ["linux"] };

const health = () => ({
  byStatus: {}, namesByStatus: {}, byCategory: {}, noRepo: [], noShots: [], missingAlt: [], orphanShots: [],
  weekly: null, backups: [], unreleased: [], gaDown: false,
});
const history = (snapshots = []) => ({ version: 1, snapshots, traffic: {}, attention: {} });
const render = (over = {}) =>
  stats.page({
    rows: [], history: history(), trends: { obs: [], ga: { daily: [], posts: [], clicks: [], read: { daily: new Set(), posts: new Set(), clicks: new Set() } } },
    base: null, health: health(), projects: [], now: NOW, elapsed: "1.0", ga: null, propertyId: "", posts: [], postViews: null, clicks: null, obs: [],
    ...over,
  });
// One summary tile's text, tags dropped.
const tile = (html, label) => {
  const m = html.match(new RegExp(`tile__label">${label.replace(/[()]/g, "\\$&")}</span>([\\s\\S]*?)</a>`));
  return m[1].replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
};

// ------------------------------------------------------------------ what is collected

test("a figure whose call failed is no data, never zero, in the store too", async (t) => {
  github(t, { "/repos/me/app": 502 });
  const noRepo = await stats.collectProject(project);
  assert.equal(noRepo.ok, true, "the releases arrived, so the downloads count");
  assert.deepEqual([noRepo.stars, noRepo.forks, noRepo.watchers, noRepo.issues, noRepo.prs], [null, null, null, null, 1]);
  assert.match(noRepo.push.error, /502/, "not told apart from being logged out");

  t.mock.restoreAll();
  github(t, { "/repos/me/app/issues": 502 });
  const noList = await stats.collectProject(project);
  assert.deepEqual([noList.stars, noList.issues, noList.prs], [7, null, null]);

  const store = openStore(mkdtempSync(join(dir, "store-")));
  t.after(() => closeStore(store));
  saveRun(store, { now: NOW, rows: [noRepo, { ...noList, slug: "other" }], attention: {} });
  const kept = loadHistory(store).snapshots[0].projects;
  assert.ok(!("stars" in kept.app) && !("issues" in kept.app));
  assert.ok(!("prs" in kept.other) && !("issues" in kept.other));
  assert.equal(kept.other.stars, 7);
});

test("every page of releases counts, not only the newest 100", async (t) => {
  const many = Array.from({ length: 130 }, (_, i) => release(`v1.0.${130 - i}`, ["app.AppImage"]));
  github(t, {}, { "/repos/me/app/releases": many });
  const r = await stats.collectProject(project);
  assert.equal(r.total, 130);
  assert.equal(r.releaseCount, 130);
});

test("a push that could not be read keeps its branch, so the watch can try again", async (t) => {
  github(t, { "/repos/me/app/commits/main": 502 });
  assert.deepEqual((await stats.collectProject(project)).push, { error: "HTTP 502", branch: "main" });
});

test("each half of the traffic that failed is null, and a rate limit is not a refusal", async (t) => {
  github(t, { "/repos/me/app/traffic/clones": 500 });
  const half = await stats.collectTraffic("me/app");
  assert.deepEqual([half.views, half.uniques, half.clones, half.cloneUniques], [10, 4, null, null]);
  t.mock.restoreAll();
  github(t, { "/repos/me/app/traffic/views": 403 }, {}, { "x-ratelimit-remaining": "0" });
  const limited = await stats.collectTraffic("me/app");
  assert.equal(limited.denied, undefined);
  assert.equal(limited.views, null);
  t.mock.restoreAll();
  github(t, { "/repos/me/app/traffic/views": 403 });
  assert.deepEqual(await stats.collectTraffic("me/app"), { denied: true });
});

test("an openSUSE read that failed is an error, not a missing package or a zero", async (t) => {
  t.mock.method(console, "warn", () => {});
  const answer = (search, head, counts) =>
    t.mock.method(globalThis, "fetch", async (url, { method } = {}) => {
      if (method === "HEAD") return new Response(null, { status: head });
      const body = String(url).includes("package_locations") ? { data: search }
        : String(url).includes("stat_download") ? { data: [counts] } : { id: 1 };
      return new Response(JSON.stringify(body), { status: 200 });
    });
  answer([], 503);
  assert.equal((await stats.collectObs(project)).error, true);
  answer([], 404);
  assert.equal(await stats.collectObs(project), null);
  answer([{ path: "/repositories/home:/milnet/x" }], 200, { cnt_1d: null, cnt_7d: 4, cnt_30d: 9 });
  assert.equal((await stats.collectObs(project)).error, true);
});

test("a backup record that is there but cannot be read is not called missing", async () => {
  mkdirSync(join(dir, "ants-terminal", "roadmap-backup-export.state"), { recursive: true }); // a folder: opens, will not read
  const [exported, snapshot] = await stats.readBackups();
  assert.equal(exported.unreadable, true);
  assert.equal(snapshot.missing, true);
});

test("a backup job with no success for two days is broken, even with no error on record", () => {
  const job = (days) => ({ ...health(), backups: [{ job: "export", label: "Backup", unit: "u", attempt: iso(days), success: "", error: "" }] });
  assert.deepEqual(stats.attentionItems([], job(3)).flatMap((i) => i.keys), ["backup:export:stale"]);
  assert.deepEqual(stats.attentionItems([], job(1)), []);
  assert.match(render({ health: job(1) }), /no success yet[\s\S]*result unknown/);
});

// ------------------------------------------------------------------- what is compared

const snap = (daysAgo, projects) => ({
  at: iso(daysAgo),
  projects: Object.fromEntries(Object.entries(projects).map(([k, p]) => [k, typeof p === "number" ? { win: 0, mac: 0, linux: p } : p])),
});

test("a window longer than its name is left out of the total and labelled", () => {
  // No run between ten days ago and today: the reading nearest a week back is ten days old.
  const h = history([snap(20, { a: 1, b: 1 }), snap(10, { a: 5, b: 5 }), snap(7, { b: 6 }), snap(0, { a: 25, b: 9 })]);
  assert.equal(Math.round(stats.windowDownloads(h, "a", 7).covered), 10);
  const rows = [{ slug: "a", name: "A" }, { slug: "b", name: "B" }];
  assert.deepEqual(stats.windowTotal(rows, h, 7), { count: 3, of: 1, all: 2 });
  assert.match(render({ rows: rows.map((r) => ({ ...r, repo: "me/x", ok: false })), history: h }), /20<br><span class="dim">over 10 d</);
});

test("the archive counts days for each figure on its own", () => {
  const day = (n) => iso(n).slice(0, 10);
  const from = Date.parse(`${day(3)}T00:00:00Z`);
  const sum = stats.windowSum({ [day(3)]: { views: 4, uniques: 2 }, [day(2)]: { clones: 3, cloneUniques: 1 } }, from, from + 3 * DAY);
  assert.deepEqual(sum.views, { total: 4, days: 1 });
  assert.deepEqual(sum.clones, { total: 3, days: 1 });
});

test("a change compares only the projects both readings hold", () => {
  const base = snap(1, { a: { linux: 10, stars: 5 }, gone: { linux: 90, stars: 9 }, c: { linux: 1 } });
  const rows = [{ slug: "a", stars: 6 }, { slug: "fresh", stars: 50 }, { slug: "c", stars: 4 }];
  assert.match(stats.deltaSince(rows, base, (r) => r.stars, (p) => p.stars), /\+1</);
});

// ----------------------------------------------------------------------- what is shown

test("the page says a figure was not read, and never prints it as zero", async (t) => {
  github(t, { "/repos/me/app": 502, "/repos/me/app/issues": 502, "/repos/me/app/traffic/views": 502 });
  const r = await stats.collectProject(project);
  const html = render({ rows: [r], projects: [project] });
  assert.match(tile(html, "Stars"), /^— 1 project not read/);
  assert.match(tile(html, "Repo views (14d)"), /^— 1 project not read/);
  assert.match(tile(html, "Open issues"), /^— 1 repo not read/);
  assert.match(tile(html, "Open PRs"), /^— 1 repo not read/);
  const activity = html.slice(html.indexOf('data-table="activity"'));
  assert.equal((activity.slice(0, activity.indexOf("</table>")).match(/no data/g) || []).length, 5);
  assert.match(html, /Open issues and pull requests could not be read/);
  assert.doesNotMatch(html, /Last commit<\/dt><dd><span class="dim">never/);
});

test("a page path that would link off the site is shown as text", () => {
  const seen = (pagePath) => ({ pagePath, screenPageViews: 1, activeUsers: 1, userEngagementDuration: 1 });
  const ga = { days: 28, daily: [], pages: [seen("/blog/"), seen("@evil.example/")], sources: [], countries: [], totals: {} };
  const html = render({ propertyId: "1", ga });
  assert.match(html, /href="[^"]*\/blog\/"/);
  assert.match(html, /@evil\.example\//);
  assert.doesNotMatch(html, /href="[^"]*evil/);
});

test("a list that could not be read keeps how long its items have been open", () => {
  const h = { attention: { "issue:app": "2026-01-01T00:00:00Z", "pr:app": "2026-01-02T00:00:00Z" } };
  stats.updateAttention(h, [], [{ slug: "app", ok: true, issuesOk: false, upstreamPrs: [], push: null }], NOW);
  assert.deepEqual(Object.keys(h.attention).sort(), ["issue:app", "pr:app"]);
});

test("posts that could not be read are not reported as none", () => {
  const ga = { days: 28, daily: [], pages: [], sources: [], countries: [], totals: {} };
  const html = render({ propertyId: "1", ga, posts: null });
  assert.match(html, /posts in <code>src\/posts\/<\/code> could not be read/);
  assert.doesNotMatch(html, /No blog posts yet/);
});

test("a project's clicks are summed whichever address its page was reached by", () => {
  const ga = { days: 28, daily: [], pages: [], sources: [], countries: [], totals: {} };
  const clicks = { days: 28, rows: [{ pagePath: "/p/app", eventCount: 2 }, { pagePath: "/p/app.html", eventCount: 3 }] };
  const html = render({ propertyId: "1", ga, clicks, projects: [project] });
  const table = html.slice(html.indexOf('data-table="ga-clicks"'));
  assert.deepEqual([...table.slice(0, table.indexOf("</table>")).matchAll(/data-sort="(\d+)"/g)].map((m) => m[1]), ["5"]);
});

test("the one-time rise is named once on each tab it shows on, for 30 days", () => {
  const said = (now) => {
    const html = render({ now: Date.parse(now) });
    const start = (sec) => html.indexOf(`<section class="sec" data-sec="${sec}"`);
    const at = (from, to) => html.slice(from, to).split("left out releases past").length - 1;
    return {
      summary: at(html.indexOf('class="summary"'), start("ov")),
      projects: at(start("proj"), start("att")),
      downloads: at(start("dl"), start("ga")),
      trends: at(start("trend"), start("queue")),
      page: html.split("left out releases past").length - 1,
    };
  };
  assert.deepEqual(said("2027-01-22T12:00:00Z"), { summary: 1, projects: 1, downloads: 1, trends: 1, page: 4 });
  assert.equal(said("2027-01-23T12:00:00Z").page, 0);
  assert.doesNotMatch(render({ now: Date.parse("2027-01-01T00:00:00Z") }), /class="note banner"/);
});

test("after a gap in runs the week figures say how far they reach", () => {
  const read = (daysAgo, linux) => snap(daysAgo, { app: { linux } });
  const row = { slug: "app", name: "App", repo: "me/app", project, ok: true, total: 30, downloads: { win: 0, mac: 0, linux: 30 },
    stars: 0, forks: 0, issueList: [], prList: [], upstreamPrs: [], perRelease: [], unexplained: [], lostAssets: [], missingAssets: [], releasesUrl: "u", latestAt: null, pushedAt: null };
  const page = (snapshots) => render({ rows: [row], history: history(snapshots) });
  const card = (html) => html.slice(html.indexOf('<article class="pcard"'), html.indexOf('class="facts facts--tight"'));
  // No reading lies close enough to a week ago: the newest before this one is a month old.
  assert.equal(tile(page([read(30, 10), read(20, 20), read(0, 30)]), "Downloads (7d)"), "— no reading close enough to 7 days ago");
  assert.equal(tile(page([read(0, 30)]), "Downloads (7d)"), "— needs two runs");
  const long = page([read(12, 10), read(0, 30)]);
  assert.match(card(long), /20 <span class="dim">over 12 d<\/span><\/strong><span>7 days/);
  assert.match(long, /Busiest this week<\/dt><dd>App, 20 <span class="dim">over 12 d<\/span>/);
});
