// The owner's by-hand scripts report what really happened: ship.sh, close-changelog.mjs and
// install-stats-service.sh. Each runs in a scratch checkout with stand-ins for the outside world.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { scratchSite } from "./scratch-site.mjs";

// ---- ship.sh

async function shipSite(t, gh) {
  const s = await scratchSite(t, {
    copy: ["scripts/ship.sh"],
    files: { ".gitignore": "*.log\n" },
    bins: { gh, sleep: "exit 0" }, // it waits a minute for a run to appear
  });
  s.publish();
  return s;
}

test("ship.sh fails when GitHub could not be asked about the deploy", async (t) => {
  const r = (await shipSite(t, "exit 1")).run("scripts/ship.sh");
  assert.equal(r.status, 1);
  assert.match(r.stdout, /could not ask GitHub/);
});

test("ship.sh still accepts a push that starts no deploy", async (t) => {
  const r = (await shipSite(t, "exit 0")).run("scripts/ship.sh");
  assert.equal(r.status, 0);
  assert.match(r.stdout, /no deploy run started/);
});

test("ship.sh refuses to run off main", async (t) => {
  const s = await shipSite(t, "exit 0");
  s.git(s.site, "switch", "-q", "-c", "other");
  s.git(s.site, "commit", "-q", "--allow-empty", "-m", "not on main");
  const r = s.run("scripts/ship.sh");
  assert.equal(r.status, 1);
  assert.match(r.stdout, /not main/);
});

// ---- close-changelog.mjs

test("close-changelog --check fails where the real close would, and writes nothing", async (t) => {
  const s = await scratchSite(t, { copy: ["scripts/close-changelog.mjs"] });
  const file = join(s.site, "CHANGELOG.md");
  const close = (...args) => s.run("node", ["scripts/close-changelog.mjs", ...args], { WEEKLY_POST_TODAY: "2026-02-01" });
  const bad = "# Changelog\n\n## [Unreleased]\n\n### Added\n\n- one\n\n## 2026-02-01\n\nstray text\n";
  await writeFile(file, bad);
  assert.equal(close("--check").status, 1);
  assert.equal(close().status, 1);

  const good = bad.replace("stray text", "### Added\n\n- two");
  await writeFile(file, good);
  const r = close("--check");
  assert.equal(r.status, 0);
  assert.match(r.stdout, /would close/);
  assert.equal(await readFile(file, "utf8"), good);
});

// ---- install-stats-service.sh

/** `major` is the Node version the build asks for; `unitEnv` what systemd reports. */
async function install(t, { major = "1", unitEnv = "STATS_PORT=4321", active = 0, http = 503 }) {
  const s = await scratchSite(t, {
    copy: ["scripts/install-stats-service.sh"],
    files: { "local-CI.sh": `#!/usr/bin/env bash\necho ${major}\n`, "node_modules/x": "" },
    bins: {
      python3: "exit 0", gh: "exit 0", journalctl: "exit 0", sleep: "exit 0",
      sudo: 'echo "sudo: $*" >>"$SCRATCH_LOG"',
      systemctl: `case "$*" in
  *is-active*) exit ${active} ;;
  *show*) [[ $* == *--value* ]] || printf 'Environment='; echo "${unitEnv}" ;;
esac`,
      // As curl does: -f turns an HTTP error into a failure, and no server is one always.
      curl: `echo "curl: $*" >>"$SCRATCH_LOG"
${http ? `[[ $1 == -*f* ]] && exit 22; exit 0` : "exit 7"}`,
    },
  });
  return { ...s.run("scripts/install-stats-service.sh"), log: await s.log() };
}

test("close-changelog --help prints the usage, an unknown option is refused, and neither writes", async (t) => {
  const s = await scratchSite(t, { copy: ["scripts/close-changelog.mjs"] });
  const file = join(s.site, "CHANGELOG.md");
  const text = "# Changelog\n\n## [Unreleased]\n\n### Added\n\n- one\n";
  await writeFile(file, text);
  const help = s.run("node", ["scripts/close-changelog.mjs", "--help"]);
  assert.equal(help.status, 0);
  assert.match(help.stdout, /Usage: .*--check/);
  assert.equal(s.run("node", ["scripts/close-changelog.mjs", "--chekc"]).status, 2);
  assert.equal(await readFile(file, "utf8"), text);
});

test("the installer accepts a server that is still building its first page", async (t) => {
  const r = await install(t, {});
  assert.equal(r.status, 0, r.stdout);
  assert.match(r.stdout, /dashboard is running/);
});

test("the installer fails when nothing answers, or something else holds the port", async (t) => {
  assert.equal((await install(t, { http: 0 })).status, 1);
  assert.equal((await install(t, { active: 3 })).status, 1);
});

test("the installer checks the port the unit really has", async (t) => {
  for (const [unitEnv, port] of [["STATS_PORT=4321 PORT=5997", 5997], ["STATS_PORT=5001 X=1", 5001], ["", 4321]]) {
    const r = await install(t, { unitEnv });
    assert.match(r.log, new RegExp(`curl: .*http://127\\.0\\.0\\.1:${port}/`), unitEnv);
  }
});

test("the installer replaces a Node older than the build's, and keeps a newer one",
  { skip: process.platform !== "linux" }, async (t) => {
    assert.match((await install(t, { major: "999" })).log, /sudo: .*nodejs999/);
    assert.doesNotMatch((await install(t, { major: "1" })).log, /sudo:/);
  });
