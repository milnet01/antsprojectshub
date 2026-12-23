// The Google Analytics reader (lib/ga.mjs): the days it says it read, and its sign-in. Google is
// a stand-in here, and so is the key, which is made fresh for each run.

import { test } from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

process.env.TZ = "Africa/Johannesburg"; // the property's zone, which the reader's dates are in
const dir = mkdtempSync(join(tmpdir(), "aph-ga-"));
process.on("exit", () => rmSync(dir, { recursive: true, force: true }));
const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const keyFile = join(dir, "key.json");
writeFileSync(
  keyFile,
  JSON.stringify({ client_email: "reader@example.invalid", private_key: privateKey.export({ type: "pkcs8", format: "pem" }) })
);
process.env.GOOGLE_APPLICATION_CREDENTIALS = keyFile; // read when the module loads

const ga = await import("../lib/ga.mjs");
const { localDay, daysSince } = await import("../lib/days.mjs");

const BEFORE_MIDNIGHT = Date.parse("2026-12-23T23:59:30+02:00");
const json = (body) => new Response(JSON.stringify(body), { status: 200 });

// First, because a token once given is kept for its hour.
test("a sign-in answer with no token is an error, and is not kept as one", async (t) => {
  let token = {};
  t.mock.method(globalThis, "fetch", async (url) => (String(url).includes("oauth2") ? json(token) : json({ rows: [] })));
  assert.equal(await ga.collectAnalytics("1"), null);
  assert.match(ga.gaError, /no access token/);
  token = { access_token: "t" };
  assert.ok(await ga.collectAnalytics("1"), "the next run signs in again");
});

test("a read that passes midnight is filed under the days it asked for", async (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: BEFORE_MIDNIGHT });
  const asked = [];
  t.mock.method(globalThis, "fetch", async (url, { body }) => {
    if (String(url).includes("oauth2")) return json({ access_token: "t" });
    asked.push(JSON.parse(body).dateRanges[0]);
    t.mock.timers.setTime(BEFORE_MIDNIGHT + 60_000); // the answer lands on the 24th
    return json({ rows: [] });
  });
  const all = await ga.collectAnalytics("1", { days: 7 });
  assert.deepEqual([all.from, all.to], ["2026-12-16", "2026-12-23"]);
  t.mock.timers.setTime(BEFORE_MIDNIGHT);
  const clicks = await ga.collectDownloadClicks("1", { days: 7 });
  assert.deepEqual([clicks.from, clicks.to], ["2026-12-16", "2026-12-23"]);
  t.mock.timers.setTime(BEFORE_MIDNIGHT);
  const posts = await ga.collectPostViews("1", "2026-12-01");
  assert.deepEqual([posts.from, posts.to], ["2026-12-01", "2026-12-23"]);
  // The dates themselves are sent, so Google cannot read "today" as a later day than we do.
  for (const range of asked) {
    assert.equal(range.endDate, "2026-12-23");
    assert.match(range.startDate, /^2026-12-(16|01)$/);
  }
});

test("a day is a calendar day, not 24 hours", () => {
  assert.equal(localDay(BEFORE_MIDNIGHT), "2026-12-23");
  const morning = Date.parse("2026-12-23T08:00:00+02:00");
  assert.equal(daysSince("2026-12-22T20:00:00+02:00", morning), 1);
  assert.equal(daysSince("2026-12-23T00:10:00+02:00", morning), 0);
  assert.equal(daysSince("2026-12-24T00:10:00+02:00", morning), 0, "a later time is never negative");
  assert.equal(daysSince(null, morning), null);
});
