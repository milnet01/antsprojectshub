// Which release files and which releases count as the app, shared by the site build and
// the stats dashboard through lib/github.mjs.

import { test } from "node:test";
import assert from "node:assert/strict";

import { isCompanionFile, assetPlatform, appReleases, ghPages } from "../lib/github.mjs";

test("licence notices shipped beside a binary are companion files, not downloads", () => {
  for (const name of ["LICENSE", "LICENSE.brotli", "LICENSE.jpeg-xl", "windows-LICENSE.libjpeg-turbo", "COPYING", "NOTICE"]) {
    assert.ok(isCompanionFile(name), name);
    assert.equal(assetPlatform(name), null, name);
  }
});

test("real downloads are not mistaken for licence notices", () => {
  assert.equal(assetPlatform("Pressless-1.0.0-x86_64.AppImage"), "linux");
  assert.equal(assetPlatform("Pressless-1.0.0-windows.zip"), "win");
  assert.equal(assetPlatform("AppWin64.zip"), "win");
  assert.equal(assetPlatform("app-darwin64.zip"), "mac");
  assert.equal(assetPlatform("app-darwin-64.zip"), "mac");
  assert.equal(isCompanionFile("licensed-app-linux.AppImage"), false);
});

test("a signed self-update notice is a companion file, an updater program is not", () => {
  assert.ok(isCompanionFile("SNATCH-UPDATE"));
  assert.equal(isCompanionFile("app-update.exe"), false);
  assert.equal(isCompanionFile("App-UPDATE-linux.AppImage"), false);
});

test("only version-tagged, non-draft releases are the app", () => {
  const tags = appReleases([
    { tag_name: "v1.0.0" },
    { tag_name: "0.3.1" },
    { tag_name: "jpeg-xl-0.12.0", prerelease: true },
    { tag_name: "deps-mpv-20261015", prerelease: true },
    { tag_name: "P06-complete" },
    { tag_name: "v2.0.0", draft: true },
  ]).map((r) => r.tag_name);
  assert.deepEqual(tags, ["v1.0.0", "0.3.1"]);
  assert.deepEqual(appReleases(null), []);
});

// The reads go through fetch, so a stand-in answers them: `pages` holds each page's reply.
async function withPages(pages, fn) {
  const real = globalThis.fetch;
  globalThis.fetch = async (url) => {
    const reply = pages[Number(new URL(url).searchParams.get("page")) - 1];
    return new Response(JSON.stringify(reply.body), { status: reply.status || 200 });
  };
  try {
    return await fn();
  } finally {
    globalThis.fetch = real;
  }
}
const hundred = (from) => Array.from({ length: 100 }, (_, i) => from + i);

test("a list longer than one page is read to its end", async () => {
  const res = await withPages([{ body: hundred(0) }, { body: [100, 101] }], () => ghPages("/x"));
  assert.equal(res.ok, true);
  assert.equal(res.data.length, 102);
  const exact = await withPages([{ body: hundred(0) }, { body: [] }], () => ghPages("/x"));
  assert.equal(exact.data.length, 100);
});

test("one failed page fails the whole list, so a short total is never taken for the full one", async () => {
  const res = await withPages([{ body: hundred(0) }, { status: 502, body: {} }], () => ghPages("/x"));
  assert.equal(res.ok, false);
  assert.equal(res.status, 502);
  assert.equal(res.data, null);
});
