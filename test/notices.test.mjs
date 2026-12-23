// Which faults the stats server pops up a desktop notice for: a new one once, and never again
// because a read in between failed.

import { test } from "node:test";
import assert from "node:assert/strict";

import { newNotices, noticeText, retryMinutes } from "../lib/notices.mjs";

const failed = { key: "ci:me/app:aaa", title: "t", body: "b" };
const empty = { key: "nofiles:me/app:v1", title: "t", body: "b" };
const read = [{ repo: "me/app", push: { branch: "main" } }];
const fresh = (r) => r.fresh.map((a) => a.key);

test("the first run announces nothing, and a fault that is still there is not announced again", () => {
  const first = newNotices(null, [failed], read);
  assert.deepEqual(fresh(first), []);
  const second = newNotices(first.held, [failed, empty], read);
  assert.deepEqual(fresh(second), [empty.key]);
  assert.deepEqual(fresh(newNotices(second.held, [failed, empty], read)), []);
});

test("a fault that cleared and came back is new", () => {
  const { held } = newNotices(new Set([failed.key]), [], read);
  assert.deepEqual(fresh(newNotices(held, [failed], read)), [failed.key]);
});

test("a fault whose repo or push could not be read is not new when it is read again", () => {
  for (const repos of [[], [{ repo: "me/app", push: null }], [{ repo: "me/app", push: { error: "HTTP 502", branch: "main" } }]]) {
    const { held } = newNotices(new Set([failed.key]), [], repos);
    assert.deepEqual(fresh(newNotices(held, [failed], read)), []);
  }
  // The release was read even where the push was not, so an empty release that is gone is gone.
  const { held } = newNotices(new Set([empty.key]), [], [{ repo: "me/app", push: { error: "HTTP 502" } }]);
  assert.ok(!held.has(empty.key));
});

test("a commit message is shown as text, not read as markup", () => {
  assert.equal(noticeText('<b>a</b> & "c"'), '&lt;b&gt;a&lt;/b&gt; &amp; "c"');
});

test("runs that read nothing are retried less and less often, up to an hour apart", () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6, 200].map(retryMinutes), [5, 10, 20, 40, 60, 60, 60]);
});
