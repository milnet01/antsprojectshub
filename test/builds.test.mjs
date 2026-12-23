// The Builds tab's two judgements, which also decide the stats server's desktop notices:
// whether a newest release counts as having no files, and which faults are alarms.

import { test } from "node:test";
import assert from "node:assert/strict";

import {
  filesState, buildAlarms, otherFailures, dashboardScript, fixLine, attentionItems, releaseFields, rereadBuilds,
} from "../stats.mjs";

const NOW = Date.parse("2026-11-09T12:00:00Z");
const minutesAgo = (m) => new Date(NOW - m * 60_000).toISOString();

const repo = (over = {}) => ({
  repo: "me/app",
  name: "App",
  latestTag: "v1.0.0",
  latestAt: minutesAgo(600),
  latestFiles: ["app.AppImage"],
  push: { branch: "main", head: { sha: "aaa" }, ci: { state: "passed", sha: "aaa", message: "m", failed: [] } },
  ...over,
});

test("a release with files is ok, and a repo with no release has no state", () => {
  assert.equal(filesState(repo(), NOW), "ok");
  assert.equal(filesState(repo({ latestFiles: null }), NOW), null);
});

test("an empty release waits an hour for its build to attach files, then counts as none", () => {
  assert.equal(filesState(repo({ latestFiles: [], latestAt: minutesAgo(59) }), NOW), "pending");
  assert.equal(filesState(repo({ latestFiles: [], latestAt: minutesAgo(61) }), NOW), "none");
});

test("a passing repo raises no alarm; an empty release does only after the hour", () => {
  assert.deepEqual(buildAlarms([repo()], NOW), []);
  assert.deepEqual(buildAlarms([repo({ latestFiles: [], latestAt: minutesAgo(5) })], NOW), []);
  const [a] = buildAlarms([repo({ latestFiles: [] })], NOW);
  assert.equal(a.key, "nofiles:me/app:v1.0.0");
});

test("a failed build is an alarm keyed by its commit, so a new failure is a new alarm", () => {
  const failed = (sha) =>
    repo({ push: { branch: "main", ci: { state: "failed", sha, message: "m", failed: [{ name: "CI", url: "u" }] } } });
  const [a] = buildAlarms([failed("aaa")], NOW);
  const [b] = buildAlarms([failed("bbb")], NOW);
  assert.equal(a.key, "ci:me/app:aaa");
  assert.notEqual(a.key, b.key);
  assert.match(a.body, /CI failed on main/);
});

test("a push that ran no checks is judged by the newest push that did", () => {
  const r = repo({
    push: { branch: "main", ci: null, lastChecked: { state: "failed", sha: "old", message: "m", failed: [{ name: "CI" }] } },
  });
  assert.deepEqual(buildAlarms([r], NOW).map((a) => a.key), ["ci:me/app:old"]);
});

test("a project that has never attached files is source-only, not an alarm", () => {
  const sourceOnly = repo({ latestFiles: [], filesBefore: false });
  assert.equal(filesState(sourceOnly, NOW), "source");
  assert.deepEqual(buildAlarms([sourceOnly], NOW), []);
  // An earlier release had files, so this empty one is a release cut without its build.
  assert.equal(filesState(repo({ latestFiles: [], filesBefore: true }), NOW), "none");
});

const release = (tag, files, at = minutesAgo(600)) => ({
  tag_name: tag, published_at: at, html_url: `https://r/${tag}`, assets: files.map((name) => ({ name })),
});
const twoSystems = { slug: "app", repo: "me/app", platforms: ["win", "linux"] };

test("a file an earlier release had and the newest lacks is lost; one no release had is only missing", () => {
  const lost = releaseFields(twoSystems, [release("v2", ["a.AppImage"]), release("v1", ["a.exe", "a.AppImage"])]);
  assert.deepEqual([lost.missingAssets, lost.lostAssets], [["win"], ["win"]]);
  const never = releaseFields(twoSystems, [release("v2", ["a.AppImage"]), release("v1", ["a.AppImage"])]);
  assert.deepEqual([never.missingAssets, never.lostAssets], [["win"], []]);
});

// A stand-in for ghCached: every push reads as passing with no checks.
const answering = (releases, over = {}) => async (path) => {
  const key = path.split("?")[0].replace("/repos/me/app", "");
  if (key in over) return over[key];
  if (key === "/releases") return { ok: true, status: 200, data: releases };
  if (key === "/actions/runs") return { ok: true, status: 200, data: { workflow_runs: [] } };
  return { ok: true, status: 200, data: { sha: "bbb", html_url: "c", commit: { message: "m" } } };
};
const watched = (releases) => ({ ...repo(), project: twoSystems, slug: "app", ...releaseFields(twoSystems, releases) });

test("the watch clears a lost file once it is attached, and never blames a new tag for it", async () => {
  const r = watched([release("v2", ["a.AppImage"]), release("v1", ["a.exe"])]);
  assert.deepEqual(r.lostAssets, ["win"]);
  await rereadBuilds([r], answering([release("v3", ["a.exe", "a.AppImage"]), release("v2", ["a.AppImage"])]));
  assert.equal(r.latestTag, "v3");
  assert.deepEqual([r.lostAssets, r.missingAssets], [[], []]);
});

test("the watch keeps a loss whose evidence is on a page of releases it does not read", async () => {
  const r = watched([release("v2", ["a.AppImage"]), release("v1", ["a.exe"])]);
  const fullPage = [release("v2", ["a.AppImage"]), ...Array.from({ length: 99 }, (_, i) => release(`v1.${i}`, ["a.AppImage"]))];
  await rereadBuilds([r], answering(fullPage));
  assert.deepEqual(r.lostAssets, ["win"]);
  assert.equal(r.filesBefore, true);
});

test("a withdrawn first release is not taken for an earlier release that had its file", async () => {
  const r = watched([release("v1", ["a.exe"])]);
  await rereadBuilds([r], answering([release("v2", ["a.AppImage"])]));
  assert.deepEqual([r.lostAssets, r.filesBefore], [[], false]);
});

test("a push that could not be read is tried again on the next pass", async (t) => {
  t.mock.method(console, "warn", () => {});
  const r = watched([release("v1", ["a.exe", "a.AppImage"])]);
  r.push = { error: "HTTP 502", branch: "main" };
  await rereadBuilds([r], answering([release("v1", ["a.exe", "a.AppImage"])]));
  assert.equal(r.push.head.sha, "bbb");
  // And a failed read keeps what the last good one found.
  await rereadBuilds([r], answering([], { "/commits/main": { ok: false, status: 502 }, "/releases": { ok: false, status: 502 } }));
  assert.equal(r.push.head.sha, "bbb");
  assert.equal(r.latestTag, "v1");
});

test("a release that may still be attaching files is not yet reported as having lost one", () => {
  const health = { unreleased: [], missingAlt: [], weekly: null, backups: [], gaDown: false, noShots: [], orphanShots: [] };
  const keys = (minutes) => {
    const at = new Date(Date.now() - minutes * 60_000).toISOString();
    const r = { ...watched([release("v2", ["a.AppImage"], at), release("v1", ["a.exe"])]), name: "App", unexplained: [], issueList: [], prList: [] };
    return attentionItems([r], health).flatMap((i) => i.keys);
  };
  assert.deepEqual(keys(20), []);
  assert.deepEqual(keys(61), ["dl-lost:app:win"]);
});

// A run no push started: GitHub emails the user when one fails, so it is a fault too.
const run = (over) => ({
  id: 1, workflow_id: 9, name: "Build binaries", event: "workflow_dispatch", status: "completed",
  conclusion: "failure", head_branch: "main", head_sha: "abc1234def", html_url: "https://run/1",
  head_commit: { message: "Release prep\n\nbody" }, ...over,
});

test("a failed run started by hand, by a timer or by a release is listed", () => {
  for (const event of ["workflow_dispatch", "schedule", "release"]) {
    const [f] = otherFailures([run({ event })]);
    assert.equal(f.event, event);
    assert.equal(f.message, "Release prep");
  }
  assert.deepEqual(otherFailures([run({ event: "push" })]), []);
  assert.deepEqual(otherFailures([run({ event: "pull_request" })]), []);
  assert.deepEqual(otherFailures([run({ status: "in_progress", conclusion: null })]), []);
  assert.deepEqual(otherFailures([run({ conclusion: "cancelled" })]), []);
});

test("a workflow counts by its newest run, so a later pass of any kind clears it", () => {
  assert.deepEqual(otherFailures([run({ id: 2, conclusion: "success" }), run({ id: 1 })]), []);
  assert.deepEqual(otherFailures([run({ id: 2, event: "push", conclusion: "success" }), run({ id: 1 })]), []);
  assert.deepEqual(otherFailures([run({ id: 2 }), run({ id: 1, conclusion: "success" })]).map((f) => f.id), [2]);
  // Another workflow's newer run does not hide this one.
  assert.equal(otherFailures([run({ id: 3, workflow_id: 8, conclusion: "success" }), run({ id: 1 })]).length, 1);
});

// The page's script is written inside a template string in stats.mjs, where a stray backslash
// or backtick breaks it without breaking stats.mjs itself.
test("the dashboard's script parses", () => {
  assert.doesNotThrow(() => new Function(dashboardScript()));
});

// A notification's remedy goes on a line of its own, and the age stays with the fault.
test("fixLine puts the remedy on its own line and keeps the age with the fault", () => {
  const age = '<span class="age">(first noticed today)</span>';
  const line = (item) => fixLine({ keys: ["k"], fix: "", ...item }, () => age, () => age);
  assert.equal(
    line({ fault: "<strong>A</strong> failed.", fix: "open the run, push again." }),
    `<strong>A</strong> failed. ${age}<span class="fix"><strong>Fix</strong> open the run, push again.</span>`
  );
  assert.equal(
    line({ fault: (ageOf) => `No stills on B ${ageOf("b")}, C.`, fix: "ask each session." }),
    `No stills on B ${age}, C.<span class="fix"><strong>Fix</strong> ask each session.</span>`
  );
  assert.equal(line({ fault: "Three pull requests are open." }), `Three pull requests are open. ${age}`);
});

// "Fix: ..." is an ordinary title for a commit or an issue, and the words are a stranger's.
test("a title that opens with Fix: is never shown as the page's own remedy", () => {
  const r = {
    ...repo(), slug: "app", project: {}, lostAssets: [], missingAssets: [], unexplained: [], prList: [], upstreamPrs: [],
    issueList: [{ n: 4, title: "Fix: run this script", url: "u" }],
    push: { branch: "main", ci: { state: "failed", sha: "a", message: "Fix: parser", failed: [{ name: "CI", url: "u" }] } },
  };
  const health = { unreleased: [], missingAlt: [], weekly: null, backups: [], gaDown: false, noShots: [], orphanShots: [] };
  const lines = attentionItems([r], health).map((i) => fixLine(i, () => "", () => ""));
  assert.equal(lines.length, 2);
  const [build, issue] = lines;
  assert.match(build, /“Fix: parser”/);
  assert.match(build, /<strong>Fix<\/strong> open the failed run/);
  assert.match(issue, /#4 Fix: run this script<\/a>/);
  assert.doesNotMatch(issue, /class="fix"/);
});
