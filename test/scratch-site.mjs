// A throwaway copy of this site for testing scripts/ without touching the real one: a git
// checkout with its own bare "origin", and stand-ins first on the PATH for every program that
// would otherwise reach GitHub, systemd, the desktop or an AI session.

import { execFileSync, spawnSync } from "node:child_process";
import { chmod, copyFile, mkdir, mkdtemp, readFile, realpath, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

/**
 * Make the scratch checkout. `copy` lists the files taken from this repository, `files` adds
 * others as path -> text, and `bins` are the stand-ins, name -> shell script body. A stand-in
 * can keep a record in "$SCRATCH_LOG".
 */
export async function scratchSite(t, { copy = [], files = {}, bins = {} }) {
  const base = await realpath(await mkdtemp(join(tmpdir(), "ants-site-test-")));
  t.after(() => rm(base, { recursive: true, force: true }));
  const site = join(base, "site");
  const bin = join(base, "bin");
  const logFile = join(base, "log");
  await mkdir(bin, { recursive: true });
  await writeFile(logFile, "");

  // The pre-push gate runs these tests from inside a git hook, whose GIT_* variables would
  // point every git call here at the real repository. The machine's own git settings, hooks
  // included, stay out for the same reason.
  const env = Object.fromEntries(Object.entries(process.env)
    .filter(([k]) => !/^(GIT_|WEEKLY_POST_|DIGEST_)/.test(k)));
  Object.assign(env, {
    PATH: `${bin}:${env.PATH}`, HOME: base, SCRATCH_LOG: logFile,
    THUMBNAIL_DIR: join(base, "thumbnails"), // never the owner's own folder of pictures
    // Only a repository on this disk can be fetched from or pushed to.
    GIT_ALLOW_PROTOCOL: "file", GIT_CONFIG_GLOBAL: "/dev/null", GIT_CONFIG_SYSTEM: "/dev/null",
    GIT_AUTHOR_NAME: "Test", GIT_AUTHOR_EMAIL: "test@example.invalid",
    GIT_COMMITTER_NAME: "Test", GIT_COMMITTER_EMAIL: "test@example.invalid",
  });

  const put = async (file, text, mode) => {
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, text);
    if (mode) await chmod(file, mode);
  };
  for (const f of copy) {
    await mkdir(dirname(join(site, f)), { recursive: true });
    await copyFile(join(ROOT, f), join(site, f)); // keeps the executable bit
  }
  for (const [f, text] of Object.entries(files)) {
    await put(join(site, f), text, f.endsWith(".sh") ? 0o755 : undefined);
  }
  for (const [name, body] of Object.entries(bins)) {
    await put(join(bin, name), `#!/usr/bin/env bash\n${body}\n`, 0o755);
  }

  const git = (dir, ...args) =>
    execFileSync("git", ["-C", dir, ...args], { env, encoding: "utf8", stdio: "pipe" }).trim();
  /** Start a repository on main with everything in `dir` committed. */
  const commitAll = (dir, message, when) => {
    execFileSync("git", ["init", "-q", "-b", "main", dir], { env });
    git(dir, "add", "-A");
    const at = when ? { GIT_AUTHOR_DATE: when, GIT_COMMITTER_DATE: when } : {};
    execFileSync("git", ["-C", dir, "commit", "-q", "--allow-empty", "-m", message],
      { env: { ...env, ...at } });
  };
  const run = (cmd, args = [], extra = {}) =>
    spawnSync(cmd, args, { cwd: site, env: { ...env, ...extra }, encoding: "utf8", timeout: 60_000 });

  return {
    base, site, env, git, commitAll, run, put,
    log: () => readFile(logFile, "utf8"),
    /** Commit the site and give it a bare "origin" that already holds it. */
    publish() {
      commitAll(site, "site", "2026-01-01T00:00:00Z");
      execFileSync("git", ["init", "-q", "--bare", "-b", "main", join(base, "origin.git")], { env });
      git(site, "remote", "add", "origin", join(base, "origin.git"));
      git(site, "push", "-q", "-u", "origin", "main");
    },
  };
}
