// Whole runs of the dashboard, full and watch, in a scratch copy of the repo: its .stats/ is the
// copy's own, and every address is a stand-in.

import { test } from "node:test";
import assert from "node:assert/strict";
import { cpSync, mkdtempSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const copy = mkdtempSync(join(tmpdir(), "aph-run-"));
process.on("exit", () => rmSync(copy, { recursive: true, force: true }));
for (const part of ["stats.mjs", "lib", "src"]) cpSync(join(ROOT, part), join(copy, part), { recursive: true });
symlinkSync(realpathSync(join(ROOT, "node_modules")), join(copy, "node_modules"));
writeFileSync(join(copy, "src/projects.json"), JSON.stringify({
  projects: [{ slug: "app", name: "App", repo: "me/app", platforms: ["linux"], status: "live" }],
}));
// All read when the modules load: no real login, key or backup record is looked for.
Object.assign(process.env, { GITHUB_TOKEN: "stand-in", HOME: copy, XDG_STATE_HOME: copy, GOOGLE_APPLICATION_CREDENTIALS: join(copy, "none.json") });

const stats = await import(pathToFileURL(join(copy, "stats.mjs")).href);
const { openStore, closeStore, loadHistory } = await import(pathToFileURL(join(copy, "lib/store.mjs")).href);

const readings = () => {
  const store = openStore(join(copy, ".stats"));
  try {
    return loadHistory(store).snapshots.length;
  } finally {
    closeStore(store);
  }
};
const quietly = (t) => {
  for (const name of ["log", "warn"]) t.mock.method(console, name, () => {});
};

test("a run that could read no project stores nothing and reports no faults", async (t) => {
  quietly(t);
  t.mock.method(globalThis, "fetch", async () => new Response("{}", { status: 401 }));
  const r = await stats.generate();
  assert.deepEqual([r.ok, r.total], [0, 1]);
  assert.equal(readings(), 0);
  assert.deepEqual([r.alarms, r.repos], [null, null]);
});
