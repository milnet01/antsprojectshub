import { execFileSync } from "node:child_process";

// Shared GitHub I/O and release-asset matching.
//
// Used by both build.mjs (the public site) and stats.mjs (the local dashboard) so the two
// can never disagree about which file counts as a Windows/macOS/Linux download — if they
// drifted, the dashboard would report numbers the site doesn't show.

// Auth: GITHUB_TOKEN if set (CI always sets it), otherwise borrow the GitHub CLI's login.
// The fallback means no personal token has to be created or stored just to lift the 60
// calls/hour anonymous limit — `gh` is already authenticated on the dev machine, and its
// token carries the push access the traffic endpoints require. A missing or logged-out
// `gh` falls through to unauthenticated, which every caller already handles.
function readToken() {
  if (process.env.GITHUB_TOKEN) return { token: process.env.GITHUB_TOKEN, source: "env" };
  try {
    const out = execFileSync("gh", ["auth", "token"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    if (out) return { token: out, source: "gh" };
  } catch {
    /* gh not installed or not logged in — unauthenticated is a supported mode */
  }
  return { token: "", source: "none" };
}

let TOKEN = "";
// `let`, not `const`: importers get a live binding, so a later resolveAuth() that finds a
// token updates every call-site's view without them re-importing anything.
export let hasToken = false;
export let tokenSource = "none";

// Re-checked before each run rather than resolved once at import, because `gh` usually keeps
// the token in the desktop keyring — which is still locked when the stats service starts at
// boot. Resolving once would leave that process unauthenticated for its entire life: traffic
// stats permanently blank and every run capped at 60 calls/hour, even hours later after a
// manual refresh. A found token is cached, so only the not-found case ever pays for a repeat
// `gh` call.
export function resolveAuth() {
  if (!hasToken) {
    const { token, source } = readToken();
    TOKEN = token;
    hasToken = Boolean(token);
    tokenSource = source;
  }
  return { hasToken, tokenSource };
}

resolveAuth();

// A connection that stalls rather than fails would otherwise hold the run for minutes; this
// turns it into an ordinary failed read, which every caller has a fallback for.
const TIMEOUT_MS = 20_000;

// Full result — callers that need to tell "no permission" from "nothing there" (the
// traffic endpoints answer 403 without a push-access token, 404 for a missing repo).
export async function ghRequest(path) {
  try {
    const res = await fetch(`https://api.github.com${path}`, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: {
        Accept: "application/vnd.github+json",
        "User-Agent": "ants-projects-hub-build",
        "X-GitHub-Api-Version": "2022-11-28",
        ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
      },
    });
    const remaining = Number(res.headers.get("x-ratelimit-remaining") ?? NaN); // no header is not "none left"
    if (!res.ok) return { ok: false, status: res.status, remaining, data: null };
    return { ok: true, status: res.status, remaining, data: await res.json() };
  } catch (err) {
    return { ok: false, status: 0, remaining: NaN, data: null, error: err.message };
  }
}

// ghRequest, but asking GitHub "has this changed?": each answer's ETag is kept, sent back as
// If-None-Match, and a 304 hands back the kept body. GitHub does not count an authorised 304
// against the hourly limit, so a path polled often costs only when it changed. The cache
// lives as long as the process; the stats server's builds watch is what it is for.
const etagCache = new Map(); // path → { etag, data }
export async function ghCached(path) {
  const kept = etagCache.get(path);
  try {
    const res = await fetch(`https://api.github.com${path}`, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: {
        Accept: "application/vnd.github+json",
        "User-Agent": "ants-projects-hub-build",
        "X-GitHub-Api-Version": "2022-11-28",
        ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
        ...(kept ? { "If-None-Match": kept.etag } : {}),
      },
    });
    const remaining = Number(res.headers.get("x-ratelimit-remaining") ?? NaN); // no header is not "none left"
    if (res.status === 304 && kept) return { ok: true, status: 304, remaining, data: kept.data };
    if (!res.ok) return { ok: false, status: res.status, remaining, data: null };
    const data = await res.json();
    const etag = res.headers.get("etag");
    if (etag) etagCache.set(path, { etag, data });
    return { ok: true, status: res.status, remaining, data };
  } catch (err) {
    return { ok: false, status: 0, remaining: NaN, data: null, error: err.message };
  }
}

// Every page of a list, as ghRequest answers it. One failed page fails the whole read: a list
// missing its older half would look complete, and every total taken from it would be short.
export async function ghPages(path) {
  const all = [];
  for (let page = 1; ; page++) {
    const res = await ghRequest(`${path}?per_page=100&page=${page}`);
    if (!res.ok) return res;
    if (!Array.isArray(res.data)) return { ...res, ok: false, data: null, error: "the answer was not a list" };
    all.push(...res.data);
    if (res.data.length < 100) return { ...res, data: all };
  }
}

// Body-or-null. The site build's only failure mode is "use the fallback", so it never
// needs the status code.
export async function ghJson(path) {
  return (await ghRequest(path)).data;
}

// A repo file as text, straight from raw.githubusercontent.com rather than the contents
// API. Needed because that API refuses to inline a file over 1 MB: it answers 200 with
// `encoding: "none"` and an EMPTY `content`, which reads as "this repo has no such file"
// rather than as a failure. Ants Terminal's CHANGELOG.md is 1.29 MB, so its whole release
// history — 100 versions — silently had no notes to fall back to. raw has no size cap.
//
// Same token, so a rate limit or a private repo behaves the way the rest of the build
// does, and text-or-null for the same reason ghJson is body-or-null: every caller here
// wants a fallback, never an exception.
export async function ghRaw(repo, filePath) {
  try {
    const res = await fetch(`https://raw.githubusercontent.com/${repo}/HEAD/${filePath}`, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: {
        "User-Agent": "ants-projects-hub-build",
        ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
      },
    });
    return res.ok ? await res.text() : null;
  } catch {
    return null;
  }
}

// Files that ride along with a release but are never the thing a visitor wants to run:
// signatures, checksum manifests (`SHA256SUMS` as well as `foo.zip.sha256`), auto-updater
// metadata (`*.AppImage.manifest`, Ants Terminal's signed self-update file, Snatch's `SNATCH-UPDATE`), SBOMs,
// Python wheels and Arch's `PKGBUILD` build recipe, which rides beside the source archive
// and must keep that exact name for `makepkg`. Excluded from platform matching *before* ASSET_PAT
// runs, because several of them carry an OS name and GitHub lists assets alphabetically —
// `finbreak-0.1.18-windows.cdx.json` would otherwise sort ahead of the real `.exe` and win
// the Windows download button, and `RetroDB-...-Linux.zip.sha256` would be counted as a
// Linux download. Licence notices that must ship beside a binary (`LICENSE.brotli`,
// `windows-LICENSE.zlib`, `COPYING`, `NOTICE`) are here too. Source archives are
// deliberately NOT here: a `*-Windows.zip` really is the download for several projects.
const COMPANION_PAT =
  /\.(sig|asc|pem|sha\d+|zsync|blockmap|torrent|manifest|ya?ml|json|whl|txt|md)$|sha\d+sums?|checksums?|cosign|sbom|intoto|\.att\b|^PKGBUILD$|^[\w.]+-UPDATE$|^([\w.-]+[-_])?(LICEN[CS]E|COPYING|NOTICE)(\.[\w.+-]+)?$/i;

export const isCompanionFile = (name) => COMPANION_PAT.test(name);

// Match a release asset to a platform by filename. Deliberately conservative: a Linux
// match needs an AppImage/deb/rpm/flatpak extension or the word "linux" — so a plain
// source `*.tar.gz` (e.g. a Python sdist) is NOT mistaken for a Linux binary.
export const ASSET_PAT = {
  win: /\.(exe|msi)$|windows|(?<!dar)win-?(64|32)|[-_]win[-_.]/i, // "darwin64" is a Mac file
  mac: /\.(dmg|pkg)$|macos|mac[-_.]|osx|darwin/i,
  linux: /\.(appimage|deb|rpm|flatpak)$|linux/i,
};

// The releases that are the app itself: not drafts, and tagged with a version number
// (`v1.2.0`, `0.3.1`). A repo can also publish side releases tagged otherwise — a helper
// binary the app fetches (Pressless's `jpeg-xl-0.12.0`, Snatch's `deps-mpv-…`) or a
// milestone marker (MAME Curator's `P06-complete`). Those are not versions a visitor
// installs, so they stay out of the changelog, the download tally and the latest pick.
export const appReleases = (list) =>
  (Array.isArray(list) ? list : []).filter((r) => !r.draft && /^v?\d/i.test(r.tag_name || ""));

// Newest *stable* release from a newest-first, draft-free list — falling back to a
// prerelease only for repos that have only ever shipped prereleases, so they still get a
// download rather than none.
export function pickLatestRelease(nonDraft) {
  return nonDraft.find((r) => !r.prerelease) || nonDraft[0] || null;
}

// `only` is a project's optional `assetMatch` from projects.json: a regex a file must also
// match to be its download. It is for a release that ships two builds per OS, where the
// first match is not the one a visitor wants. A list is tried in order, so a project can
// prefer one build and fall back to the next where a release lacks it (RetroDB's
// Python-included zip, then its plain one).
const wanted = (only) => (only ? [].concat(only).map((s) => new RegExp(s)) : [null]);

export function pickAsset(assets, pl, only = null) {
  const pat = ASSET_PAT[pl];
  if (!pat) return null;
  for (const want of wanted(only)) {
    const hit = (assets || []).find((a) =>
      !isCompanionFile(a.name) && pat.test(a.name) && (!want || want.test(a.name))
    );
    if (hit) return hit;
  }
  return null;
}

// Linux files that each install on one family of distros only. A release that ships both,
// and no single file every distro can run (an AppImage or a Flatpak), gets one button per
// family: the first-match rule would otherwise hand every Linux visitor the `.rpm`, which
// sorts first. `key` names the format in the build's per-format download tally.
export const LINUX_PACKAGES = [
  { key: "deb", pat: /\.deb$/i, label: "Debian · Ubuntu" },
  { key: "rpm", pat: /\.rpm$/i, label: "Fedora · openSUSE" },
];

// [{ key, label, asset }] for each family, or null when the release does not split that way.
export function linuxPackages(assets, only = null) {
  const want = only ? wanted(only) : null;
  const files = (assets || []).filter((a) => !isCompanionFile(a.name) && (!want || want.some((w) => w.test(a.name))));
  if (files.some((a) => /\.(appimage|flatpak)$/i.test(a.name))) return null;
  const found = LINUX_PACKAGES.map((f) => ({ ...f, asset: files.find((a) => f.pat.test(a.name)) || null }));
  return found.every((f) => f.asset) ? found : null;
}

// The one place that decides which OS an asset belongs to. First match wins, so a file is
// never double-counted across two platforms; null means it matched nothing (a companion
// file, a source tarball, or a binary named in a way the patterns above don't recognise).
export function assetPlatform(name) {
  if (isCompanionFile(name)) return null;
  return Object.keys(ASSET_PAT).find((k) => ASSET_PAT[k].test(name)) || null;
}
