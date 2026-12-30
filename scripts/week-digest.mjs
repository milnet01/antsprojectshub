#!/usr/bin/env node
// Week digest — the facts for this week's blog post, gathered by git and gh at no
// token cost, so the post is written from one compact file instead of by reading
// hundreds of commits. Local only, like stats.mjs: it writes .digest/<date>.md, which
// is .gitignored, and build.mjs never imports it. It also writes .digest/clones, the clones
// the digest names, one per line: the list scripts/clone-git.sh lets the post's sessions read.
// Taken from here and not from the digest, which quotes text other people wrote.
//
//   node scripts/week-digest.mjs                          # since the newest post was committed
//   node scripts/week-digest.mjs --since=2026-09-09T17:36:00+02:00
//
// Prints the digest's path on stdout. Borrowed from the stats dashboard: a source that
// could not be read is written as "could not be read", never as none — a false "no
// releases" would put a project that shipped into the quiet list. When nothing moved and
// something could not be read, it exits 1: that is not a quiet week, only an unknown one.

import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { mkdir, readdir, readFile, stat, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { appReleases } from "../lib/github.mjs";

const execFileP = promisify(execFile);
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
// The project clones sit beside this repository. Override when they don't.
const CLONES = resolve(process.env.DIGEST_CLONES_DIR || join(ROOT, ".."));
// What the reader of the digest checks a commit with; it takes no git options.
const CLONE_GIT = join(ROOT, "scripts/clone-git.sh");
const EMPTY_TREE = "4b825dc642cb6eb9a060e54bf8d69288fbee4904";

// Per-project ceilings, in characters. They stop one very busy repository crowding out
// the rest; a clipped section says so and names where the remainder lives.
const CAP = { changelog: 12_000, roadmap: 5_000, commits: 15_000 };
// A commit body's lines are kept only when they carry a figure, and only this many.
const FIGURE_LINES_PER_COMMIT = 4;
// Releases read per project, newest first. A list this long may have been cut short.
const RELEASES_READ = 30;
const TRAILER = /^(Co-Authored-By|Claude-Session|Signed-off-by):|^CLAUDE\.md rule 14/i;

async function run(cmd, args) {
  try {
    const { stdout } = await execFileP(cmd, args, { maxBuffer: 256 * 1024 * 1024 });
    return stdout;
  } catch {
    return null;
  }
}
const git = (dir, ...args) => run("git", ["-C", dir, ...args]);
const gh = (...args) => run("gh", args);

/** A path as it has to be typed in a shell command: quoted only when it needs it. */
const shellWord = (s) => (/^[\w@%+=:,./-]+$/.test(s) ? s : `'${s.replaceAll("'", "'\\''")}'`);

function clip(text, max, where) {
  if (text.length <= max) return text;
  const cut = text.slice(0, text.lastIndexOf("\n", max) + 1);
  return `${cut}… clipped: ${text.length - cut.length} more characters in ${where}\n`;
}

/** The window opens when the newest post was committed, unless --since says otherwise. */
async function windowStart() {
  const posts = (await readdir(join(ROOT, "src/posts")))
    .filter((f) => /^\d{4}-\d{2}-\d{2}-.+\.md$/.test(f))
    .sort();
  const lastPost = posts.at(-1) ?? null;
  const flag = process.argv.find((a) => a.startsWith("--since="));
  let since;
  if (flag) {
    since = new Date(flag.slice("--since=".length));
  } else {
    if (!lastPost) throw new Error("no earlier post to measure from — pass --since=<date>");
    const iso = (await git(ROOT, "log", "-1", "--format=%cI", "--", `src/posts/${lastPost}`))?.trim();
    if (!iso) throw new Error(`${lastPost} is not committed yet — commit it, or pass --since=<date>`);
    since = new Date(iso);
  }
  if (Number.isNaN(since.getTime())) throw new Error(`${flag} is not a date`);
  return { since, lastPost };
}

/**
 * GitHub "owner/name" (lower-cased) → local clone. Worktrees and scratch copies point at
 * the same URL, so only a real clone (.git is a directory) counts, and one whose folder
 * name matches the repository's wins over any other.
 */
async function localClones() {
  const norm = (s) => s.toLowerCase().replace(/[-_.]/g, "");
  const best = new Map();
  for (const entry of await readdir(CLONES, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const dir = join(CLONES, entry.name);
    if (!(await stat(join(dir, ".git")).catch(() => null))?.isDirectory()) continue;
    const url = (await git(dir, "remote", "get-url", "origin"))?.trim();
    const m = url && /github\.com[/:]([^/]+\/[^/]+?)(?:\.git)?\/?$/i.exec(url);
    if (!m) continue;
    const key = m[1].toLowerCase();
    const named = norm(entry.name) === norm(m[1].split("/")[1]);
    if (!best.has(key) || (named && !best.get(key).named)) best.set(key, { dir, named });
  }
  return new Map([...best].map(([key, v]) => [key, v.dir]));
}

/** Lines a file gained between `base` and `tip`, filtered by `keep`. */
async function addedLines(dir, base, tip, file, keep) {
  const diff = await git(dir, "diff", "--unified=0", base, tip, "--", file);
  if (diff === null) return null;
  return diff
    .split("\n")
    .filter((l) => l.startsWith("+") && !l.startsWith("+++"))
    .map((l) => l.slice(1))
    .filter(keep)
    .join("\n");
}

/**
 * Where this clone's public work stands: its current branch or the default branch, as last
 * pushed or fetched, whichever has the newer commit. A clone can sit on a branch that was
 * merged long ago, and a fork's own work can live off its default branch. Everything the
 * digest says of a clone is read from here and not from HEAD, so work nobody else can see yet
 * is never written about.
 */
async function pushedTip(dir) {
  const branch = (await git(dir, "rev-parse", "--abbrev-ref", "HEAD"))?.trim();
  let newest = null;
  for (const name of [branch, "HEAD", "main", "master"]) {
    const found = name && await git(dir, "show", "-s", "--format=%ct %H", `refs/remotes/origin/${name}`, "--");
    if (!found) continue;
    const [time, hash] = found.trim().split(" ");
    if (!newest || Number(time) > newest.time) newest = { time: Number(time), hash };
  }
  return newest?.hash ?? null;
}

async function gather(project, dir, since) {
  const sinceISO = since.toISOString();
  const r = { project, dir, releases: null, remoteCommits: null, localCount: null, tags: [] };

  // GitHub: what was published, and whether the default branch moved.
  if (project.repo) {
    const list = await gh("release", "list", "-R", project.repo, "--limit", String(RELEASES_READ),
      "--json", "tagName,publishedAt,isPrerelease");
    if (list !== null) {
      r.releases = [];
      for (const rel of JSON.parse(list).filter((x) => new Date(x.publishedAt) >= since)) {
        const assets = rel.isPrerelease ? null
          : (await gh("release", "view", rel.tagName, "-R", project.repo,
            "--json", "assets", "-q", "[.assets[].name] | join(\", \")"))?.trim();
        r.releases.push({ ...rel, assets });
      }
    }
    const n = await gh("api", `repos/${project.repo}/commits?since=${sinceISO}&per_page=100`, "-q", "length");
    if (n !== null) r.remoteCommits = Number(n.trim());
  }
  if (!dir) return r;

  // The local clone: commits, tags, and what the changelog and roadmap gained. A clone with no
  // record of GitHub cannot say what is public, so it counts as not read.
  const tip = await pushedTip(dir);
  if (tip === null) {
    r.tags = r.changelog = r.roadmap = r.commits = null;
    return r;
  }
  const count = await git(dir, "rev-list", "--count", "--remotes=origin", `--since=${sinceISO}`);
  if (count !== null) r.localCount = Number(count.trim());

  // A read that failed stays null from here on, and render() says so.
  const refs = await git(dir, "for-each-ref", "--format=%(refname:short)\t%(creatordate:iso-strict)", "refs/tags");
  const recent = (refs ?? "").split("\n").filter(Boolean).map((l) => l.split("\t"))
    .filter(([, date]) => new Date(date) >= since);
  // A tag can wait to be pushed even when its commit is not, so GitHub is asked which it has.
  const onGitHub = recent.length
    ? (await gh("api", "--paginate", `repos/${project.repo}/git/matching-refs/tags/`, "-q", ".[].ref"))?.split("\n")
    : [];
  if (refs === null || !onGitHub) r.tags = null;
  for (const [name, date] of onGitHub ? recent : []) {
    if (!onGitHub.includes(`refs/tags/${name}`)) continue;
    const commit = (await git(dir, "rev-list", "-n1", name))?.trim();
    const there = commit ? await git(dir, "tag", "--points-at", commit) : null;
    const same = (there ?? "").split("\n")
      .filter((t) => t !== name && onGitHub.includes(`refs/tags/${t}`));
    // A tag on the same commit as an earlier one is a promotion, and carries nothing new.
    r.tags.push(`${name} (${date.slice(0, 10)})${there === null ? `, its commit ${unknown}`
      : same.length ? `, same commit as ${same.join(", ")}` : ""}`);
  }

  const before = (await git(dir, "rev-list", "-1", `--before=${sinceISO}`, tip))?.trim();
  // An empty answer is a repository younger than the window: everything in it is new.
  const base = before === "" ? EMPTY_TREE : before;
  const gained = (name, keep) => (base === undefined ? null : addedLines(dir, base, tip, name, keep));
  r.changelog = await gained("CHANGELOG.md", (l) => l.trim() !== "");
  r.roadmap = await gained("ROADMAP.md", (l) => /✅|\[x\]|\bshipped\b|\bdone\b/i.test(l));
  r.range = before ? `${before}..${tip}` : tip;

  const log = await git(dir, "log", tip, "--no-merges", `--since=${sinceISO}`, "--date=short",
    "--format=%h %ad %s%x1f%b%x1e");
  if (log === null) {
    r.commits = null;
    return r;
  }
  let bookkeeping = 0;
  const entries = [];
  for (const rec of log.split("\x1e")) {
    const [head = "", body = ""] = rec.replace(/^\n+/, "").split("\x1f");
    if (!head.trim()) continue;
    if (/^\S+ \S+ records?:/i.test(head)) { bookkeeping++; continue; }
    const figures = body.split("\n").map((l) => l.trim())
      .filter((l) => /\d/.test(l) && !TRAILER.test(l))
      .slice(0, FIGURE_LINES_PER_COMMIT);
    entries.push([head, ...figures.map((f) => `    ${f}`)].join("\n"));
  }
  r.commits = entries.join("\n");
  r.bookkeeping = bookkeeping;
  return r;
}

const active = (r) => r.localCount > 0 || r.remoteCommits > 0 || r.releases?.length > 0;
// Quiet has to be known, not assumed: GitHub and the local clone, if there is one, must both
// have answered.
const readable = (r) => r.releases !== null && r.remoteCommits !== null &&
  (!r.dir || r.localCount !== null);
const unknown = "could not be read";

function render(r) {
  const p = r.project;
  const rel = r.releases === null ? unknown
    : r.releases.length === 0 ? "none"
    : r.releases.map((x) => `${x.tagName} on ${x.publishedAt.slice(0, 10)} ${x.isPrerelease
      ? "(preview only)" : `(stable; downloads: ${x.assets == null ? unknown : x.assets || "no files attached"})`}`).join("; ");
  const out = [
    `## ${p.name ?? p.slug} (slug \`${p.slug}\`, listed on the site as ${p.status})`,
    "",
    `- Repository: ${p.repo}; local clone: ${r.dir ?? "none found"}`,
    `- Commits in the window: ${r.dir ? r.localCount ?? unknown : "no clone"} pushed, all branches` +
      `${r.bookkeeping ? ` (${r.bookkeeping} are bookkeeping, not listed)` : ""};` +
      ` ${r.remoteCommits ?? unknown}${r.remoteCommits === 100 ? "+" : ""} on GitHub's default branch`,
    `- GitHub releases published in the window: ${rel}`,
    `- Tags created in the window: ${!r.dir ? "no clone" : r.tags === null ? unknown : r.tags.join("; ") || "none"}`,
  ];
  // Null text is a read that failed; empty text is nothing to show.
  const section = (title, text, cap, where) => {
    if (text === null) out.push("", `### ${title}`, "", unknown);
    // A tilde fence, because changelogs and commit bodies carry backtick fences of their own.
    if (text) out.push("", `### ${title}`, "", "~~~~~~", clip(text, cap, where).trimEnd(), "~~~~~~");
  };
  // The rest of a clipped section is read out of the pushed commits, never out of the clone's
  // own file, which can hold lines that are not public.
  const history = `${shellWord(CLONE_GIT)} ${shellWord(r.dir ?? "")} log ${r.range}`;
  section("CHANGELOG.md gained", r.changelog, CAP.changelog, `${history} CHANGELOG.md`);
  section("ROADMAP.md lines marked done", r.roadmap, CAP.roadmap, `${history} ROADMAP.md`);
  section("Commits (hash, date, subject; body lines carrying a figure)", r.commits, CAP.commits, history);
  return out.join("\n");
}

const { since, lastPost } = await windowStart();
const [clones, { projects }] = await Promise.all([
  localClones(),
  readFile(join(ROOT, "src/projects.json"), "utf8").then(JSON.parse),
]);
const reports = await Promise.all(projects.map((p) =>
  p.repo ? gather(p, clones.get(p.repo.toLowerCase()) ?? null, since)
    : { project: p, unpublished: true }));

const busy = reports.filter((r) => !r.unpublished && active(r))
  .sort((a, b) => (b.localCount ?? b.remoteCommits ?? 0) - (a.localCount ?? a.remoteCommits ?? 0));
const quiet = reports.filter((r) => !r.unpublished && !active(r) && readable(r));
const unread = reports.filter((r) => !r.unpublished && !active(r) && !readable(r));
const unpublished = reports.filter((r) => r.unpublished);
// Previews and side releases are left out. One project that did not answer, or whose list was
// cut short, makes the whole count unknown.
const listed = reports.filter((r) => !r.unpublished);
const stable = listed.map((r) => appReleases((r.releases ?? []).map((x) => ({ ...x, tag_name: x.tagName })))
  .filter((x) => !x.isPrerelease).length).filter(Boolean);
const releaseCount = listed.some((r) => r.releases === null || r.releases.length === RELEASES_READ) ? unknown
  : `${stable.reduce((a, b) => a + b, 0)} from ${stable.length} project${stable.length === 1 ? "" : "s"}`;
const names = (rs) => rs.map((r) => r.project.name ?? r.project.slug).join(", ") || "none";
const siteTip = await pushedTip(ROOT);
const siteLog = (siteTip && await git(ROOT, "log", siteTip, "--no-merges", `--since=${since.toISOString()}`,
  "--date=short", "--format=%h %ad %s")) ?? unknown;

const now = new Date();
const text = [
  ...(busy.length || unread.length ? [] : ["NO-ACTIVITY", ""]),
  `# Week digest: ${since.toISOString()} to ${now.toISOString()}`,
  "",
  `Previous post: src/posts/${lastPost}`,
  "",
  "Gathered by scripts/week-digest.mjs from git and GitHub. Every figure is copied from",
  "its source; check one with",
  `\`${shellWord(CLONE_GIT)} <clone> show <hash>\`.`,
  "\"could not be read\" means unknown, never none.",
  "Only work already on GitHub is listed. A clone's own files may hold more, not public yet.",
  "",
  // scripts/post-thumbnail.mjs reads this line, so it stays above any repository's own text.
  `- Stable releases in the window: ${releaseCount}`,
  `- Quiet (no pushed commits, no releases, checked): ${names(quiet)}`,
  `- Could not be read (GitHub or the local clone did not answer): ${names(unread)}`,
  `- No repository to read (unpublished): ${names(unpublished)}`,
  "",
  "## This site's own commits in the window",
  "",
  "~~~~~~",
  siteLog.trim() || "none",
  "~~~~~~",
  "",
  ...busy.map(render),
  "",
].join("\n");

const file = join(ROOT, ".digest", `${now.toLocaleDateString("en-CA")}.md`);
await mkdir(dirname(file), { recursive: true });
await writeFile(file, text);
await writeFile(join(ROOT, ".digest", "clones"),
  busy.filter((r) => r.dir).map((r) => `${r.dir}\n`).join(""));
if (!busy.length && unread.length) {
  console.error(`week-digest: no project is known to have moved, but these could not be read: ${names(unread)}`);
  process.exit(1);
}
console.log(file);
