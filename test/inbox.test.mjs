// Which inbox notes the stats server sends: each new fault once, a fault that clears and
// comes back again, nothing for a read that failed, and the user's own upstream pull
// requests only when they gain comments or stop being open.

import { test } from "node:test";
import assert from "node:assert/strict";

import { inboxItems, planNotes, mailboxFor, call } from "../lib/inbox.mjs";
import { shownIssues } from "../stats.mjs";

const NOW = Date.parse("2026-11-09T12:00:00Z");

const repo = (over = {}) => ({
  repo: "me/app",
  name: "App",
  issuesOk: true,
  issueList: [],
  prList: [],
  upstreamPrs: [],
  latestTag: "v1.0.0",
  latestAt: "2026-11-01T00:00:00Z",
  latestFiles: ["app.AppImage"],
  filesBefore: true,
  lostAssets: [],
  push: { branch: "main", ci: { state: "passed", sha: "aaa", message: "m", failed: [] } },
  ...over,
});

const issue = { n: 7, title: "Crash on start", url: "https://github.com/me/app/issues/7" };
const plan = (repos, sent = {}, now = NOW) => planNotes(sent, inboxItems(repos, now));

test("a new issue is sent once, with its title and link but none of its text", () => {
  const first = plan([repo({ issueList: [{ ...issue, body: "STRANGER-TEXT", text: "STRANGER-TEXT" }] })]);
  assert.equal(first.send.length, 1);
  assert.doesNotMatch(first.send[0].body, /STRANGER-TEXT/);
  assert.equal(first.send[0].repo, "me/app");
  assert.match(first.send[0].body, /#7/);
  assert.match(first.send[0].body, /Crash on start/);
  assert.match(first.send[0].body, /issues\/7/);
  const again = plan([repo({ issueList: [issue] })], first.next);
  assert.deepEqual(again.send, []);
});

test("the same fault always produces the same body, so dedupe can match it", () => {
  const a = plan([repo({ issueList: [issue] })]).send[0].body;
  // A later pass, as in real use: a body holding the time would differ here.
  const b = plan([repo({ issueList: [issue] })], {}, NOW + 26 * 3600_000).send[0].body;
  assert.equal(a, b);
});

test("a closed issue is forgotten, so reopening it sends again", () => {
  const { next } = plan([repo({ issueList: [issue] })]);
  const closed = plan([repo()], next);
  assert.deepEqual(closed.send, []);
  assert.deepEqual(plan([repo({ issueList: [issue] })], closed.next).send.length, 1);
});

test("an issue list that could not be read neither sends nor forgets", () => {
  const { next } = plan([repo({ issueList: [issue] })]);
  const unread = plan([repo({ issuesOk: false, issueList: [] })], next);
  assert.deepEqual(unread.send, []);
  assert.deepEqual(plan([repo({ issueList: [issue] })], unread.next).send, []);
});

test("a failed build is sent once per commit", () => {
  const failed = (sha) =>
    repo({ push: { branch: "main", ci: { state: "failed", sha, message: "fix", failed: [{ name: "CI", url: "https://run" }] } } });
  const first = plan([failed("aaa")]);
  assert.equal(first.send.length, 1);
  assert.match(first.send[0].body, /CI/);
  assert.deepEqual(plan([failed("aaa")], first.next).send, []);
  assert.equal(plan([failed("bbb")], first.next).send.length, 1);
});

test("a release that lost its files is sent; a source-only one is not", () => {
  const lost = plan([repo({ latestFiles: [], filesBefore: true })]);
  assert.equal(lost.send.length, 1);
  assert.match(lost.send[0].body, /v1\.0\.0/);
  assert.deepEqual(plan([repo({ latestFiles: [], filesBefore: false })]).send, []);
  const partial = plan([repo({ lostAssets: ["win"] })]);
  assert.equal(partial.send.length, 1);
  assert.match(partial.send[0].body, /Windows/);
});

test("a release still attaching its files has lost none yet, and clears none", () => {
  const lost = (latestTag, latestAt) => repo({ latestTag, latestAt, lostAssets: ["win"] });
  const old = plan([lost("v1.0.0", "2026-11-01T00:00:00Z")]);
  assert.equal(old.send.length, 1);
  const fresh = plan([lost("v1.1.0", new Date(NOW - 10 * 60_000).toISOString())], old.next);
  assert.deepEqual(fresh.send, []);
  assert.deepEqual(fresh.next, old.next);
  const settled = plan([lost("v1.1.0", new Date(NOW - 61 * 60_000).toISOString())], fresh.next);
  assert.equal(settled.send.length, 1);
  assert.match(settled.send[0].body, /v1\.1\.0/);
});

test("an upstream pull request is news only when it gains comments or stops being open", () => {
  const up = (comments) => ({ n: 5, title: "Fix", url: "https://github.com/up/x/pull/5", comments });
  const seen = plan([repo({ upstreamPrs: [up(0)] })]);
  assert.deepEqual(seen.send, []);
  const commented = plan([repo({ upstreamPrs: [up(2)] })], seen.next);
  assert.equal(commented.send.length, 1);
  assert.match(commented.send[0].body, /comment/);
  assert.deepEqual(plan([repo({ upstreamPrs: [up(2)] })], commented.next).send, []);
  const gone = plan([repo({ upstreamPrs: [] })], commented.next);
  assert.equal(gone.send.length, 1);
  assert.match(gone.send[0].body, /no longer open/);
  assert.match(gone.send[0].body, /pull\/5/);
  // A failed search (null) is not "closed".
  assert.deepEqual(plan([repo({ upstreamPrs: null })], commented.next).send, []);
});

test("a run with nothing sent yet sends what is open now, but no upstream comment counts", () => {
  const first = plan(
    [repo({ issueList: [issue], upstreamPrs: [{ n: 5, title: "Fix", url: "u", comments: 3 }] })],
    {}
  );
  assert.equal(first.send.length, 1);
  assert.match(first.send[0].body, /Crash on start/);
});

test("a fork is found through any of its GitHub remotes, and a project's origin wins over another's second remote", () => {
  const mailbox = mailboxFor([
    { export_slug: "rusty-psn", github_repo: "RainbowCookie32/rusty-psn", github_repos: ["RainbowCookie32/rusty-psn", "milnet01/rusty-psn"] },
    { export_slug: "fork", github_repo: "me/Fork", github_repos: ["me/Fork", "them/Lib"] },
    { export_slug: "lib", github_repo: "them/Lib", github_repos: ["them/Lib"] },
  ]);
  assert.equal(mailbox("milnet01/rusty-psn"), "rusty-psn");
  assert.equal(mailbox("them/Lib"), "lib");
  assert.equal(mailbox("me/fork"), "fork");
  assert.equal(mailbox("me/unknown"), null);
});

test("a failed run no push started is sent once, and a list that could not be read forgets nothing", () => {
  const other = { id: 42, name: "Build binaries", event: "workflow_dispatch", branch: "main", sha: "abc1234def", message: "prep", url: "https://run/42" };
  const withRuns = (others) => repo({ push: { branch: "main", ci: { state: "passed", sha: "aaa", message: "m", failed: [] }, others } });
  const first = plan([withRuns([other])]);
  assert.equal(first.send.length, 1);
  assert.match(first.send[0].body, /Build binaries failed on me\/app \(started by hand, main, commit abc1234 "prep"\): https:\/\/run\/42/);
  assert.deepEqual(plan([withRuns([other])], first.next).send, []);
  const unread = plan([withRuns(null)], first.next);
  assert.deepEqual(plan([withRuns([other])], unread.next).send, []);
  const cleared = plan([withRuns([])], first.next);
  assert.equal(plan([withRuns([other])], cleared.next).send.length, 1);
});

test("a delivery program that stops before reading its input is a failed call, not a crash", async () => {
  // More than a pipe holds, so the write is still going when the program ends.
  const { ok } = await call("/bin/true", process.cwd(), { body: "x".repeat(1 << 20) });
  assert.equal(ok, false);
});

// ------------------------------------------------------------ the owner's own issues

const gh = (n, login, comments = 0) => ({ number: n, title: "T" + n, html_url: "u" + n, comments, user: { login } });
const by = (login, type = "User") => ({ user: { login, type } });

test("an issue the owner opened is hidden until someone else replies", async () => {
  const comments = { 2: [by("Me")], 3: [by("me"), by("visitor")], 4: [by("helper[bot]", "Bot")] };
  const shown = await shownIssues([gh(1, "me"), gh(2, "Me", 1), gh(3, "me", 2), gh(4, "me", 1), gh(5, "visitor")], "me", async (n) => comments[n]);
  assert.deepEqual(shown.map((i) => [i.n, Boolean(i.mine)]), [[3, true], [5, false]]);
});

test("the owner's issue is shown when its comments could not be read", async () => {
  const shown = await shownIssues([gh(1, "me", 1)], "me", async () => null);
  assert.deepEqual(shown.map((i) => i.n), [1]);
});

test("a reply on the owner's issue is announced as a reply, not a new issue", () => {
  const { send } = plan([repo({ issueList: [{ ...issue, mine: true }] })]);
  assert.match(send[0].body, /^Someone replied to your issue #7 on me\/app/);
});
