// Ants Projects Hub — static site generator.
// Reads src/projects.json plus the hand-written About copy in src/about/, enriches
// published projects with their GitHub release history, and writes dist/. A single
// project's GitHub failure uses its fallback and never aborts the build. Runs in CI
// (authenticated via GITHUB_TOKEN) or locally (unauthenticated; offline → fallbacks).
//
// The prose a visitor reads is OURS: About copy comes from src/about/<slug>.md and the
// changelog is rendered onto this site in full, so a visitor never has to leave for
// GitHub to find out what a project is or what changed in it. What still points at
// GitHub is what only GitHub can serve — the release binaries, the issue tracker, and
// credit to the upstream of a fork.

import { readFile, writeFile, mkdir, rm, cp, readdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { marked } from "marked";
import sanitizeHtml from "sanitize-html";
import {
  basePage,
  esc,
  ORIGIN,
  CSP,
  setAssetVersion,
  setAnalyticsId,
} from "./lib/templates.mjs";
import { loadPosts, excerpt } from "./lib/posts.mjs";
import { textLength, topLevelBlocks } from "./lib/html.mjs";
import { loadAbout, loadPolicies } from "./lib/about.mjs";
import {
  ghJson,
  ghPages,
  ghRaw,
  ghRequest,
  assetPlatform,
  pickAsset,
  pickLatestRelease,
  appReleases,
  LINUX_PACKAGES,
  linuxPackages,
  hasToken,
} from "./lib/github.mjs";

const ROOT = dirname(fileURLToPath(import.meta.url));
const DIST = join(ROOT, "dist");

// ---------------------------------------------------------------- presentation
const STATUS = {
  live: { label: "Live", cls: "pill--live" },
  beta: { label: "Beta", cls: "pill--beta" },
  wip: { label: "Early WIP", cls: "pill--wip" },
  soon: { label: "Coming soon", cls: "pill--soon" },
};
const PLATFORM = { win: "Windows", mac: "macOS", linux: "Linux", web: "Web" };
const PLAT_SHORT = { win: "WIN", mac: "MAC", linux: "LNX", web: "WEB" };

// Landing-page grouping: projects are split into themed sections (the jump-nav
// anchors), and sorted by status within each theme so finished work leads.
const CATEGORY = {
  engines: { label: "Engines & Graphics", id: "engines" },
  games: { label: "Games", id: "games" },
  emulation: { label: "Emulation & Retro", id: "emulation" },
  media: { label: "Media", id: "media" },
  utilities: { label: "Desktop Utilities", id: "utilities" },
};
const CATEGORY_ORDER = ["engines", "games", "emulation", "media", "utilities"];
const STATUS_ORDER = { live: 0, beta: 1, wip: 2, soon: 3 };

const isPublished = (p) => Boolean(p.repo) && p.status !== "soon";
// Releases LIST page — always valid and shows pre-releases too (unlike /releases/latest,
// whose web page 404s for a repo that only has pre-releases). Kept for the download
// FALLBACK button, where the target is a file to fetch; a visitor who wants to READ the
// history is sent to changelogPath() on this site instead.
const releasesUrl = (repo) => `https://github.com/${repo}/releases`;
const repoUrl = (repo) => `https://github.com/${repo}`;
const issuesUrl = (repo) => `https://github.com/${repo}/issues`;
// A fork can have its issue tracker switched off on GitHub, and then the link is a dead
// end. `issuesOff` is set only when GitHub said so; an unanswered request keeps the button.
const issueButton = (p) => (p.issuesOff ? "" : ext(issuesUrl(p.repo), "Report an issue", "btn btn--ghost"));
// GitHub's own source archive for a repo — a real file, served immediately, rather than
// a page a visitor has to read and click through. `refs/tags/<tag>.zip` pins a released
// version; bare `HEAD.zip` tracks the default branch and is what a repo with no release
// at all can offer. Neither costs an API call, and `HEAD` saves having to look the
// default branch up (it differs across these repos — `main` for most, `master` for two).
const sourceZipUrl = (repo, tag) =>
  tag
    ? `https://github.com/${repo}/archive/refs/tags/${encodeURIComponent(tag)}.zip`
    : `https://github.com/${repo}/archive/HEAD.zip`;

// This site's own changelog for a project. A sibling directory of /p/<slug>.html rather
// than a second flat file, so a project can grow further pages later without the /p/
// directory turning into a pile of <slug>-<thing>.html.
const changelogPath = (p) => `/p/${p.slug}/changelog.html`;
const policyPath = (p) => `/p/${p.slug}/privacy.html`;

// Release dates read as "14 August 2026" — spelled out, because 08/14 and 14/08 are the
// same six characters and mean different days either side of the Atlantic.
const DATE_FMT = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
function dateLabel(iso) {
  if (!iso) return "";
  const d = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? "" : DATE_FMT.format(d);
}

function computeStats(projects) {
  return {
    total: projects.length,
    live: projects.filter((p) => p.status === "live").length,
  };
}

function statusPill(p) {
  const s = STATUS[p.status] || STATUS.soon;
  return `<span class="pill ${s.cls}">${esc(s.label)}</span>`;
}
function platformTags(p) {
  return `<span class="plats">${p.platforms
    .map((pl) => `<span class="plat">${esc(PLAT_SHORT[pl] || pl)}</span>`)
    .join("")}</span>`;
}

// The picture at the top of a card: the project's logo, centred on a panel in its
// category's colour, or a monogram on the same panel where there is no logo yet. Never
// a screenshot — those belong on the project page, and a shrunken screen of an app
// says less at card size than its logo does. `logo` is relative to assets/img/ (see
// src/assets/img/logos/README.md). alt="" on purpose: the link already announces itself
// with the project's name and tagline.
function cardCover(p) {
  if (p.logo) {
    return `<span class="card__cover card__cover--logo"><img src="/assets/img/${esc(
      p.logo
    )}" alt="" loading="lazy" decoding="async"></span>`;
  }
  const mono = [...p.name.trim()][0] || "?";
  return `<span class="card__cover card__cover--mono" aria-hidden="true"><span class="card__mono">${esc(
    mono
  )}</span></span>`;
}

function renderCard(p, release) {
  // Name the upstream's owner on the card, so the credit is where people look first.
  const owner = p.upstream ? p.upstream.split("/")[0] : "";
  const fork = p.isFork
    ? `<span class="card__fork">· fork${owner ? ` of ${esc(owner)}` : ""}</span>`
    : "";
  // Latest release version (stable-preferred, from fetchRelease) shown beside the status
  // pill — matches what the project page's download button offers. Absent for unpublished
  // or unreleased projects, so the card simply omits it.
  const version = release && release.version
    ? `<span class="card__version">${esc(release.version)}</span>`
    : "";
  return `<a class="card" href="/p/${esc(
    p.slug
  )}.html">
      ${cardCover(p)}
      <span class="card__body">
        <h3 class="card__name">${esc(p.name)}${fork}</h3>
        <p class="card__desc">${esc(p.tagline)}</p>
        <span class="card__meta"><span class="card__status">${statusPill(p)}${version}</span>${platformTags(p)}</span>
      </span>
    </a>`;
}

// Both the home page and each project page ask near the top, with a note saying why; at
// the foot of the page nobody read it. A project page passes its own heading.
const SITE_SUPPORT_NOTE =
  "Every app here is free and open source. Donations pay for the time it takes to fix bugs, add features and keep them working as computers change. If they're useful to you, any amount helps.";

function renderSupport(support, { heading = "Support the work", note = "" } = {}) {
  const btns = support
    .map((s) => {
      if (s.url) {
        const primary = /sponsor/i.test(s.label) ? " support__btn--primary" : "";
        return `<a class="support__btn${primary}" href="${esc(
          s.url
        )}" target="_blank" rel="noopener noreferrer">${esc(s.label)}</a>`;
      }
      return `<span class="support__btn" aria-disabled="true">${esc(
        s.label
      )} <span class="note">· soon</span></span>`;
    })
    .join("");
  return `<section class="support" id="support" aria-labelledby="support-h">
      <h2 class="section-label" id="support-h">${esc(heading)}</h2>
      ${note ? `<p class="support__note">${esc(note)}</p>` : ""}
      <div class="support__row">${btns}</div>
    </section>`;
}

// Shift release-note headings down one level. Every place notes are rendered sits
// under a section <h2> already — the "What's new" panel and each entry on the changelog
// page — so a note opening with "# 1.4.0" would otherwise emit a second <h1> and break
// the heading order a screen reader navigates by.
function demoteHeadings(html) {
  for (let n = 5; n >= 1; n--) {
    const to = n + 1;
    html = html
      .replace(new RegExp(`<h${n}(\\s|>)`, "gi"), `<h${to}$1`)
      .replace(new RegExp(`</h${n}>`, "gi"), `</h${to}>`);
  }
  return html;
}

// Sanitiser config for release notes. Notes are UNTRUSTED — a fork's upstream writes
// some of them, and anyone with push access to a repo writes the rest — so the allowlist
// is tight: no script/style/iframe, no event handlers, no javascript:/data: URLs, no
// protocol-relative links. This is deliberately NOT the allowlist lib/about.mjs and
// lib/posts.mjs use for our own in-repo copy, which may link internally.
const ALLOWED_TAGS = [
  "h1", "h2", "h3", "h4", "h5", "h6", "p", "a", "ul", "ol", "li",
  "blockquote", "pre", "code", "em", "strong", "del", "hr", "br",
  "img", "table", "thead", "tbody", "tr", "th", "td", "details",
  "summary", "span", "div", "kbd", "sub", "sup",
];
const ALLOWED_ATTR = {
  // rel, target and loading are set by the transform below, over whatever the author wrote.
  // They are listed because the sanitiser filters attributes AFTER transforming.
  a: ["href", "title", "rel", "target"],
  img: ["src", "alt", "title", "width", "height", "loading"],
  "*": ["align"],
};

// Resolve a relative URL against a base; pass through anything already absolute/anchor.
function absolutize(url, base) {
  if (!base || !url || /^(https?:|mailto:|#|\/\/)/i.test(url)) return url;
  try {
    return new URL(url, base).href;
  } catch {
    return url;
  }
}

function sanitizeOptions({ rawBase, blobBase } = {}) {
  return {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: ALLOWED_ATTR,
    allowedSchemes: ["http", "https", "mailto"],
    allowedSchemesByTag: { img: ["http", "https"] }, // images must be real fetched URLs
    allowProtocolRelative: false,
    transformTags: {
      a: (tag, attribs) => {
        if (attribs.href) attribs.href = absolutize(attribs.href, blobBase);
        attribs.rel = "noopener noreferrer nofollow";
        if (/^#/.test(attribs.href || "")) delete attribs.target; // stays on this page
        else attribs.target = "_blank";
        return { tagName: "a", attribs };
      },
      img: (tag, attribs) => {
        if (attribs.src) attribs.src = absolutize(attribs.src, rawBase);
        attribs.loading = "lazy";
        return { tagName: "img", attribs };
      },
    },
  };
}

// Most projects keep a CHANGELOG.md, and it is usually the better text: a GitHub release
// is often cut with an empty body (24 of this site's 180 releases have one, and OneUp's
// are empty to the last), while the changelog file is written deliberately. Two projects
// keep one and have cut no GitHub release at all, so without this their history is only
// readable in the repo — the exact trip this page exists to remove.
//
// Keep-a-Changelog shape: `## [1.4.5] - 2026-08-19`, running until the next `## `. The
// [Unreleased] section is skipped — it describes work that has not shipped, and putting
// it on a public page beside shipped versions reads as a release that exists.
//
// Returns { sections, unread }. `unread` is the reason the file could not be read, and is
// empty when it was read or the repo has none: "no notes" may only be said of the latter.
async function fetchChangelogSections(repo, notesBase) {
  const out = new Map();
  const res = await ghRequest(`/repos/${repo}/contents/CHANGELOG.md`);
  if (!res.ok) return { sections: out, unread: res.status === 404 ? "" : failure(res) };
  const data = res.data;
  let text = "";
  if (data.content) {
    try {
      text = Buffer.from(data.content, data.encoding || "base64").toString("utf8");
    } catch {
      text = "";
    }
  }
  // Over 1 MB the contents API answers 200 with `encoding: "none"` and an empty
  // `content` — indistinguishable, to the check above, from a repo that keeps no
  // changelog. Ants Terminal's is 1.29 MB, so all 100 of its releases fell back to
  // nothing and its on-site history was empty. `ghRaw` has no size cap; it costs a
  // second request only for a file that big, which is one repo here.
  if (!text.trim() && (data.encoding === "none" || data.size > 1_000_000)) {
    const raw = await ghRaw(repo, "CHANGELOG.md");
    if (raw === null) return { sections: out, unread: "the file is over 1 MB and its raw copy could not be read" };
    text = raw;
  }
  // Split on level-2 headings, keeping each heading with the body that follows it. The
  // Markdown parser finds them, so a "## " line inside a code block is not one. Link
  // definitions usually sit at the foot of the file, so every section gets them all.
  const tokens = marked.lexer(text);
  const defs = tokens.filter((t) => t.type === "def").map((t) => t.raw.trim()).join("\n");
  const parts = [];
  for (const t of tokens) {
    // "##" only: text underlined with "---" is a level-2 heading too, and ends nothing.
    if (t.type === "heading" && t.raw.startsWith("## ")) parts.push({ heading: t.text, body: "" });
    else if (t.type !== "def" && parts.length) parts.at(-1).body += t.raw;
  }
  for (const { heading, body: own } of parts) {
    const body = own.trim() && defs ? `${own.trimEnd()}\n\n${defs}` : own;
    // `[1.4.5] - 2026-08-19`, `[1.4.5](url) - 2026-08-19`, `1.4.5 (2026-08-19)`, or a bare
    // version. The dot is required, or "3 things to know" would be version 3.
    const m = /^\[?v?(\d+\.\d[^\]\s]*)\]?(?:\([^)]*\))?(?:\s*[-–—]?\s*\(?(\d{4}-\d{2}-\d{2})\)?)?/.exec(heading);
    if (!m) continue; // [Unreleased] and any prose heading fall out here
    if (!body.trim()) continue;
    out.set(normalizeVersion(m[1]), {
      dateISO: m[2] || "",
      html: demoteHeadings(sanitizeHtml(marked.parse(body.trim(), { gfm: true }), sanitizeOptions(notesBase))),
    });
  }
  return { sections: out, unread: "" };
}

// Why a GitHub request gave nothing, for a build warning.
const failure = (res) => res.error || (res.status ? `HTTP ${res.status}` : "no answer");

// A release tag and a changelog heading spell the same version differently often enough
// to matter — `v1.4.5` against `1.4.5` is the common pair — so both go through this
// before they are compared.
const normalizeVersion = (v) => String(v).trim().replace(/^v/i, "").toLowerCase();

// The site renders a project's WHOLE release history, so this returns every non-draft
// release, not just the newest. It costs nothing extra: the download tallies below
// already needed the full list, and the notes for each release come down in the same
// response. `latest` is the one the download buttons and the "What's new" panel use;
// `history` is what the on-site changelog page is built from.
// Returns { release, history }. They are separate on purpose: `release` is the newest
// stable release and drives the download buttons and the version pill, so it is null
// when a project has cut none — while `history` is every version the site can show and
// may be populated from CHANGELOG.md alone. Two projects here are in exactly that state.
async function fetchReleases(repo, assetMatch = null) {
  // Relative links and images in a note resolve against the repo they were written in.
  // "HEAD" rather than a branch name because the default branch would cost another API
  // call to learn, and GitHub resolves HEAD to it for both hosts.
  const notesBase = {
    rawBase: `https://raw.githubusercontent.com/${repo}/HEAD/`,
    blobBase: `https://github.com/${repo}/blob/HEAD/`,
  };

  // Prefer the newest *stable* release for `release` — never hand visitors a release-
  // candidate/preview download. RCs are transient: GitHub deletes them when the final
  // ships, leaving a dead 404 link (the exact symptom that motivated this). The list
  // endpoint (newest first, pre-releases included) lets us fall back to a prerelease
  // only for projects that have *only ever* shipped prereleases, so they still get a
  // download rather than none. Skip drafts entirely — they're visible only to push-
  // access tokens, never to the public. Every page is read, so the
  // tally and the changelog see every release and not only the newest hundred.
  const [listRes, { sections, unread }] = await Promise.all([
    ghPages(`/repos/${repo}/releases`),
    fetchChangelogSections(repo, notesBase),
  ]);
  const nonDraft = appReleases(listRes.data);
  // Why the list could not be read, or "". Without it a project GitHub could not be asked
  // about reads exactly like one that has cut no release.
  const listFailed = listRes.ok ? "" : failure(listRes);
  if (unread) console.warn(`! ${repo}: CHANGELOG.md could not be read (${unread}) — versions it covers show without notes`);

  // GitHub appends "**Full Changelog**: <compare URL>" to notes generated from its own
  // Releases UI — 52 of them across this site's projects, each rendering as a bare URL
  // used as its own link text. On GitHub it is the way to reach the previous release;
  // here the previous release is the next block down the page, so the line is both
  // redundant and the one remaining thing sending a reader back for their own history.
  //
  // Matched as a whole LINE and globally, not anchored to the end of the body: some
  // notes carry the trailer twice over, so stripping only the last one leaves the other
  // sitting there. Anchoring per-line also means a sentence that merely mentions a
  // compare URL in passing is left alone. Both URL shapes are covered — a first release
  // has nothing to compare against, so GitHub points it at /commits/<tag> instead.
  const stripCompareTrailer = (body) =>
    body
      .replace(
        /^[ \t]*\*\*Full Changelog\*\*:[ \t]*<?https:\/\/github\.com\/\S+\/(?:compare|commits)\/\S+?>?[ \t]*\r?$/gim,
        ""
      )
      .replace(/\n{3,}/g, "\n\n");

  // A paragraph pointing at the repo's own CHANGELOG.md is an "on GitHub →" link for
  // reading material, which is the one thing this page exists to remove. Ants Terminal's
  // release tool writes one on every cut, in two shapes ("See [CHANGELOG.md](…) for
  // release notes." and "Full release notes: CHANGELOG.md at this tag — <url>"), and it
  // lands two different ways: on 50 of its 106 releases the pointer IS the whole body,
  // and on 8 more it trails a real set of notes. Stripping the paragraph covers both —
  // a body that was nothing else becomes empty and falls through to CHANGELOG.md below,
  // and a real note simply loses a redundant last line. Same treatment, same reason, as
  // GitHub's own compare trailer above.
  //
  // Judged per paragraph rather than matched against those two templates, which would go
  // stale the moment the tool reworded: delete every link pointing at THIS repo's
  // CHANGELOG.md and see what the paragraph has left. A pointer leaves only its lead-in;
  // a paragraph that cites the changelog while saying something leaves its substance.
  // Repo-scoped, so a note linking some OTHER project's changelog is untouched, and the
  // residue bound is what keeps a short-but-real body — "Respin of v0.7.93-rc1 with
  // cherry-picked fixes: c6cc905" — out of it.
  const changelogLinkSrc =
    `(?:\\[[^\\]]*\\]\\(\\s*)?<?https?://github\\.com/${repo.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}` +
    `/blob/[^\\s)>]+/CHANGELOG\\.md[^\\s)>]*>?\\s*\\)?`;
  // Compiled once per repo, not per paragraph. The test is the non-global copy because a
  // global regex's .test() carries lastIndex from one paragraph to the next.
  const changelogLink = new RegExp(changelogLinkSrc, "i");
  const changelogLinks = new RegExp(changelogLinkSrc, "gi");
  const stripChangelogPointer = (body) =>
    body
      .split(/\n\s*\n/)
      .filter((para) => {
        if (!changelogLink.test(para)) return true;
        const residue = para.replace(changelogLinks, "").replace(/\s+/g, " ").trim();
        return residue.length > 80;
      })
      .join("\n\n");

  const renderNotes = (body) => {
    const md = body ? stripChangelogPointer(stripCompareTrailer(body)).trim() : "";
    return md ? demoteHeadings(sanitizeHtml(marked.parse(md, { gfm: true }), sanitizeOptions(notesBase))) : "";
  };
  // A release's own notes win; CHANGELOG.md fills in for the ones cut with an empty body
  // and for the ones whose body only points back at it.
  const notesFor = (tag, body) => renderNotes(body) || sections.get(normalizeVersion(tag))?.html || "";

  // Every version the page can show, newest first. Releases come first because they carry
  // a real publication date and a prerelease flag; a version that exists only in
  // CHANGELOG.md is folded in afterwards, so a project with no releases still gets a
  // history and one with both never lists a version twice.
  const seen = new Set();
  const history = [];
  for (const r of nonDraft) {
    if (!r.tag_name) continue;
    seen.add(normalizeVersion(r.tag_name));
    history.push({
      version: r.tag_name,
      title: r.name && r.name !== r.tag_name ? r.name : "",
      prerelease: Boolean(r.prerelease),
      dateISO: r.published_at ? r.published_at.slice(0, 10) : "",
      notesHtml: notesFor(r.tag_name, r.body),
      notesUnread: Boolean(unread),
    });
  }
  for (const [version, sec] of sections) {
    if (seen.has(version)) continue;
    const prerelease = /-(?:alpha|beta|pre|rc)/i.test(version);
    history.push({ version, title: "", prerelease, dateISO: sec.dateISO, notesHtml: sec.html });
  }
  // Sort by date, newest first, so a CHANGELOG-only version lands among the releases
  // rather than in a clump at the end. Undated entries keep the order they arrived in.
  history.sort((a, b) => (b.dateISO || "").localeCompare(a.dateISO || ""));

  const data = pickLatestRelease(nonDraft);
  if (!data || !data.tag_name) return { release: null, history, listFailed };

  const assets = Array.isArray(data.assets)
    ? data.assets.map((a) => ({ name: a.name, url: a.browser_download_url, size: a.size || 0 }))
    : [];
  // All-time downloads per OS: sum download_count across every non-draft release, assigning
  // each asset to at most one OS via the same conservative matcher the buttons use (first
  // match wins, so a file is never double-counted across two platforms).
  const downloads = { win: 0, mac: 0, linux: 0 };
  for (const r of nonDraft) {
    for (const a of Array.isArray(r.assets) ? r.assets : []) {
      const pl = assetPlatform(a.name);
      if (pl) downloads[pl] += a.download_count || 0;
      // The same total split by package format, for the one-button-per-distro case.
      const fmt = pl === "linux" && LINUX_PACKAGES.find((f) => f.pat.test(a.name));
      if (fmt) downloads[fmt.key] = (downloads[fmt.key] || 0) + (a.download_count || 0);
    }
  }

  // Platforms an EARLIER release shipped a file for. Only downloadGap() reads it: a latest
  // release missing one of these is a release cut without its build, which the source-zip
  // fallback would otherwise hide from everyone but the visitor.
  const shippedBefore = ["win", "mac", "linux"].filter((pl) =>
    nonDraft.some((r) => r !== data && pickAsset(r.assets || [], pl, assetMatch))
  );

  return {
    release: {
      version: data.tag_name,
      notesHtml: notesFor(data.tag_name, data.body),
      notesUnread: Boolean(unread),
      dateISO: data.published_at ? data.published_at.slice(0, 10) : "",
      prerelease: !!data.prerelease,
      assets,
      downloads,
      shippedBefore,
    },
    history,
    listFailed,
  };
}

// No-release repos always fall back to the repo home (never a guessed upstream
// releases URL that might 404). The upstream is still credited in the header.

// --------------------------------------------------------------- page builders
// What stands in for a version's missing notes: "none were written" only when that is known.
const noNotes = (r) =>
  r.notesUnread
    ? "This version's notes could not be read when this page was built."
    : "This release shipped without written notes.";

// The newest post, on the home page — capped at its opening blocks so a long
// entry can never push the projects off the front page. The full thing is one
// click away, and the cap is why the link says "read the rest" when there is more.
function renderLogBand(posts) {
  if (!posts.length) return "";
  const p = posts[0];
  const { html: opening, truncated } = excerpt(p.html, 620);
  // The band's own title is an <h3>, so the post's headings go below it.
  const html = opening.replace(/<(\/?)h([2-6])\b/gi, (_, slash, n) => `<${slash}h${Math.min(6, Number(n) + 2)}`);
  return `    <section class="logband" aria-labelledby="logband-h">
      <div class="logband__head">
        <h2 class="section-label" id="logband-h">From the log</h2>
        <a class="logband__all" href="/blog/">All posts →</a>
      </div>
      <article class="logband__post">
        <p class="post__date"><time datetime="${esc(p.dateISO)}">${esc(p.dateLabel)}</time></p>
        <h3 class="logband__title"><a href="${esc(p.url)}">${esc(p.title)}</a></h3>
        <div class="prose logband__lede">${html}</div>
        <p class="logband__more"><a class="btn btn--ghost" href="${esc(p.url)}">${
          truncated ? "Read the rest" : "Open the post"
        } →</a></p>
      </article>
    </section>`;
}

// The three newest releases, so a returning visitor sees what changed without opening
// every project. Each links straight to that project's "What's new". The daily build
// keeps it current; a project whose release list GitHub did not return is left out.
function renderFresh(projects, releases) {
  const fresh = projects
    .map((p) => ({ p, r: releases.get(p.slug) }))
    .filter(({ r }) => r && r.dateISO)
    .sort((a, b) => b.r.dateISO.localeCompare(a.r.dateISO))
    .slice(0, 3);
  if (!fresh.length) return "";
  const items = fresh
    .map(
      ({ p, r }) => `        <li><a class="fresh__item" href="/p/${esc(p.slug)}.html#whatsnew">
          ${cardCover(p)}
          <span class="fresh__text"><span class="fresh__name">${esc(p.name)}</span>
          <span class="fresh__meta">${esc(r.version)} · <time datetime="${esc(r.dateISO)}">${esc(
        dateLabel(r.dateISO)
      )}</time></span></span>
        </a></li>`
    )
    .join("\n");
  return `    <section class="fresh" aria-labelledby="fresh-h">
      <h2 class="section-label" id="fresh-h">Just released</h2>
      <ul class="fresh__list">
${items}
      </ul>
    </section>`;
}

function landingPage(projects, support, releases, posts) {
  const stats = computeStats(projects);
  const present = CATEGORY_ORDER.filter((c) => projects.some((p) => p.category === c));
  const jump = `<nav class="jump" aria-label="Jump to a section">
${present
    .map((c) => `      <a href="#${CATEGORY[c].id}">${esc(CATEGORY[c].label)}</a>`)
    .join("\n")}
    </nav>`;
  const groups = present
    .map((c) => {
      const cards = projects
        .filter((p) => p.category === c)
        .sort((a, b) => (STATUS_ORDER[a.status] ?? 9) - (STATUS_ORDER[b.status] ?? 9))
        .map((p) => renderCard(p, releases.get(p.slug)))
        .join("\n");
      // The theme--<id> class is what carries the category's accent colour; the hue
      // itself lives in style.css so the generator holds no design tokens.
      return `    <section class="theme theme--${CATEGORY[c].id}" id="${CATEGORY[c].id}" aria-labelledby="${CATEGORY[c].id}-h">
      <h2 class="section-label" id="${CATEGORY[c].id}-h">${esc(CATEGORY[c].label)}</h2>
      <div class="grid">
${cards}
      </div>
    </section>`;
    })
    .join("\n");
  const content = `
    <section class="hero">
      <p class="kicker">Anthony Schemel · Open Source</p>
      <h1><img class="hero__logo" src="/assets/img/favicon.svg" alt="" width="64" height="64"><span class="hero__brand">Ants Projects Hub</span></h1>
      <p class="tagline">A home for the things I build — engines, games, emulation
        tools, utilities and more. Free, open, and downloadable.</p>
      <div class="stats">
        <div class="stat"><b>${stats.total}</b><span>Projects</span></div>
        <div class="stat"><b>${stats.live}</b><span>Live now</span></div>
        <div class="stat"><b>3</b><span>Desktop OSes</span></div>
      </div>
    </section>
    ${renderSupport(support, { note: SITE_SUPPORT_NOTE })}
${renderFresh(projects, releases)}
${renderLogBand(posts)}
    ${jump}
${groups}`;
  return basePage({
    title: "Ants Projects Hub",
    description:
      "Open-source projects by Anthony Schemel — a 3D engine, games, emulation " +
      "tools, desktop utilities and more. Free and downloadable.",
    canonical: `${ORIGIN}/`,
    content,
    section: "projects",
    feed: true,
  });
}

// `dl` marks a download button for src/assets/analytics.js, which reports a click on
// one as a `download_click` event naming the project and what was fetched. Only after
// the visitor has accepted analytics; the attributes themselves send nothing. `meta` is a
// second, smaller line inside the button (a download's file type and size), so a screen
// reader hears it as part of the link's name.
function ext(url, label, cls = "btn", dl = null, meta = "") {
  const mark = dl
    ? ` data-dl-project="${esc(dl.project)}" data-dl-platform="${esc(dl.platform)}"`
    : "";
  const sub = meta ? `<span class="btn__meta">${esc(meta)}</span>` : "";
  return `<a class="${cls}" href="${esc(
    url
  )}" target="_blank" rel="noopener noreferrer"${mark}>${esc(label)}${sub}</a>`;
}

// All-time GitHub download count for one OS's binaries, shown under its download button.
const dlCountLabel = (n) => `${n.toLocaleString("en-US")} download${n === 1 ? "" : "s"}`;

// A download's type, from its file name — GitHub's own content_type calls an AppImage
// `application/octet-stream`, so it cannot tell the install notes apart. Longest suffix
// first, so `.tar.gz` is not read as `.gz`. A name with no dot at all is a bare program
// (Rolodex ships those); anything else unrecognised gets no type, and so no note.
const FILE_TYPES = [
  [/\.appimage$/i, "AppImage"],
  [/\.flatpak$/i, "Flatpak"],
  [/\.tar\.(gz|xz|bz2|zst)$/i, "TAR"],
  [/\.zip$/i, "ZIP"],
  [/\.exe$/i, "EXE"],
  [/\.msi$/i, "MSI"],
  [/\.dmg$/i, "DMG"],
  [/\.pkg$/i, "PKG"],
  [/\.deb$/i, "DEB"],
  [/\.rpm$/i, "RPM"],
];
function fileType(name) {
  const hit = FILE_TYPES.find(([pat]) => pat.test(name));
  if (hit) return hit[1];
  return name.includes(".") ? "" : "Program";
}

// A Mac file built only for Apple's own chips will not run on an Intel Mac, so its button
// says so. A file that also names an Intel build, or calls itself universal, is left unmarked.
function macChip(name) {
  return /arm64|aarch64/i.test(name) && !/universal|x86_64|x64|intel/i.test(name) ? "Apple Silicon" : "";
}

// Decimal megabytes (1 MB = 1,000,000 bytes). Whole numbers above 10 MB,
// where a decimal place is noise; a file under 1 MB (a .deb of a script) shows in KB.
function fileSize(bytes) {
  if (!bytes) return "";
  if (bytes < 1e6) return `${Math.max(1, Math.round(bytes / 1e3))} KB`;
  const mb = bytes / 1e6;
  return `${mb < 10 ? mb.toFixed(1) : Math.round(mb)} MB`;
}

// "How to install", one note per OS and file type. {file} becomes the file's own name, and
// a `backticked` command is shown as code.
// Each Windows and macOS note says what the system's warning for an app it has not checked
// looks like and how to get past it; "if", because a release signed by Microsoft or Apple
// shows none. A type with no note here gets no line.
const WIN_WARN = "If Windows shows “Windows protected your PC”, choose More info, then Run anyway.";
const MAC_WARN = "If macOS says it cannot verify the app, open System Settings → Privacy & Security and choose Open Anyway.";
const INSTALL_NOTES = {
  "win:EXE": `Run the file. ${WIN_WARN}`,
  "win:MSI": `Run the installer. ${WIN_WARN}`,
  "win:ZIP": `Right-click the zip, choose Extract All, then run the program inside. ${WIN_WARN}`,
  "mac:DMG": `Open the file and drag the app into Applications. ${MAC_WARN}`,
  "mac:PKG": `Open the file and follow the installer. ${MAC_WARN}`,
  "mac:ZIP": `Double-click the zip to unpack it, then open the app inside. ${MAC_WARN}`,
  "mac:Program": "In Terminal, run `chmod +x {file}`, then `./{file}`. " + MAC_WARN,
  "linux:AppImage": "Make the file runnable: right-click it, open Properties, and allow it to run as a program, or run `chmod +x {file}`. Then double-click it.",
  "linux:DEB": "Open it with your software installer, or run `sudo apt install ./{file}`.",
  "linux:RPM": "On openSUSE, run `sudo zypper install ./{file}`. On Fedora, run `sudo dnf install ./{file}`.",
  "linux:ZIP": "Extract the zip, then run the program inside.",
  "linux:TAR": "Extract the archive, then run the program inside.",
  "linux:Program": "In a terminal, run `chmod +x {file}`, then `./{file}`.",
};

const OS_WARN = { win: WIN_WARN, mac: MAC_WARN };

// A project's own line for an OS (`installNotes`) wins over the type's note, for files that
// need a step no type's note can name, such as a start script. The built-in notes already
// end in the warning; a project's line gets it added here.
function installNote(p, m) {
  const own = p.installNotes?.[m.pl];
  if (own) return OS_WARN[m.pl] ? `${own} ${OS_WARN[m.pl]}` : own;
  return INSTALL_NOTES[`${m.pl}:${fileType(m.asset.name)}`];
}

// The fold-out under the download buttons: one line per download that has a note, named
// by the same label its button carries. Closed by default, so it costs one line.
function installHelp(p, direct) {
  const items = direct.flatMap((m) => {
    const note = installNote(p, m);
    if (!note) return [];
    const html = esc(note.replaceAll("{file}", m.asset.name)).replace(/`([^`]+)`/g, "<code>$1</code>");
    return [`<li><strong>${esc(m.label)}:</strong> ${html}</li>`];
  });
  return items.length
    ? `<details class="reveal install"><summary class="reveal__btn">How to install</summary><ul>${items.join("")}</ul></details>`
    : "";
}

function actionButtons(p, release) {
  if (p.status === "soon") {
    return `<div class="actions">${p.platforms
      .map(
        (pl) =>
          `<span class="btn" aria-disabled="true">${esc(
            PLATFORM[pl] || pl
          )} · soon</span>`
      )
      .join("")}</div>`;
  }
  const hasRelease = Boolean(release);
  const hasWeb = p.platforms.includes("web");
  const desktop = p.platforms.filter((pl) => pl !== "web");
  // Fallback when there's no matching binary. Every button here starts a FILE
  // downloading; none lands the visitor on a GitHub page first. That rules out the two
  // this used to fall back to — the Releases page and the repo home — in favour of the
  // source archive, which is a real download and, for every project in this state, the
  // documented way to run the thing: mame-curator says clone and run `./run.sh`, and
  // demoreel, LottoTracker and Local Web Server Manager all say outright that there is
  // no packaged build yet and you run it from source. A `homepage` (e.g. Flathub) still
  // wins where one is set, because that is a better download than either.
  //
  // The label says "source" rather than "Download" on its own: the file is a zip of the
  // code, and a visitor who expected an installer should learn that from the button
  // rather than from the download.
  const fallback = p.homepage || sourceZipUrl(p.repo, hasRelease ? release.version : null);
  //
  // A fork's homepage is its upstream's download page (RetroArch's points at retroarch.com):
  // the fork ships no builds of its own, so the button names where it leads. A plain
  // "Download" there would read as the fork's own build.
  const homeHost = p.homepage ? new URL(p.homepage).hostname.replace(/^www\./, "") : "";
  const fallbackLabel = p.homepage
    ? p.isFork ? `Download from ${homeHost}` : "Download"
    : "Download source";
  const buttons = [];

  if (hasWeb) {
    // Self-hosted web app — the source archive IS the download.
    buttons.push(ext(fallback, "Download · Self-host", "btn btn--primary", { project: p.slug, platform: "self-host" }));
  }

  // Direct per-OS download to the latest release's matching file (auto-updates each
  // build); platforms without a matching file share one fallback button.
  const matched = desktop.map((pl) => ({ pl, asset: hasRelease ? pickAsset(release.assets, pl, p.assetMatch) : null }));
  // A Linux release of one package per distro family becomes one button per family
  // (see linuxPackages). Each still reports platform "linux", so the stats see one OS.
  const direct = matched.filter((m) => m.asset).flatMap((m) => {
    const split = m.pl === "linux" && linuxPackages(release.assets, p.assetMatch);
    return split
      ? split.map((f) => ({ pl: m.pl, asset: f.asset, label: f.label, count: f.key }))
      : [{ ...m, label: PLATFORM[m.pl] || m.pl, count: m.pl }];
  });
  direct.forEach((m, i) => {
    const chip = m.pl === "mac" ? macChip(m.asset.name) : "";
    const meta = [fileType(m.asset.name), chip, fileSize(m.asset.size)].filter(Boolean).join(" · ");
    // `latestLink`: GitHub's /releases/latest/ URL, so a page cached before the next release
    // still downloads that release. Only for a file named the same in every release, and
    // never for a prerelease, which /latest/ skips.
    const href = p.latestLink && !release.prerelease
      ? `https://github.com/${p.repo}/releases/latest/download/${encodeURIComponent(m.asset.name)}`
      : m.asset.url;
    const btn = ext(href, `Download · ${m.label}`, `btn ${i === 0 && !hasWeb ? "btn--primary" : ""}`, {
      project: p.slug,
      platform: m.pl,
    }, meta);
    // Cumulative all-time downloads for this OS, or this package format. A freshly-cut
    // release genuinely has none yet, and printing "0 downloads" under the button reads
    // worse than printing nothing at all — so the count appears only once there is one.
    const n = release.downloads?.[m.count] ?? 0;
    const count = n > 0 ? `<span class="dl__count">${esc(dlCountLabel(n))}</span>` : "";
    buttons.push(`<span class="dl">${btn}${count}</span>`);
  });
  // A project whose `assetMatch` lists several builds can offer the ones its buttons passed
  // over as a line of small links, introduced by its `altDownloads` text. An OS whose
  // release has only one of them gets no link.
  const rest = [].concat(p.assetMatch || []).slice(1);
  const alts = p.altDownloads && rest.length
    ? direct.flatMap((m) => {
        const a = pickAsset(release.assets.filter((x) => x !== m.asset), m.pl, rest);
        return a ? [ext(a.url, m.label, "", { project: p.slug, platform: m.pl })] : [];
      })
    : [];
  if (matched.some((m) => !m.asset)) {
    const primary = direct.length === 0 && !hasWeb ? "btn--primary" : "";
    buttons.push(ext(fallback, fallbackLabel, `btn ${primary}`, { project: p.slug, platform: p.homepage ? "homepage" : "source" }));
  }

  // The code is the one thing here only GitHub can show, so it links there.
  buttons.push(ext(repoUrl(p.repo), "View source", "btn btn--ghost"));
  buttons.push(issueButton(p));
  const altLine = alts.length
    ? `<p class="dl-alt">${esc(p.altDownloads)} ${alts.join(" · ")}</p>`
    : "";
  return `<div class="actions">${buttons.join("")}</div>${altLine}${installHelp(p, direct)}`;
}

// Curated screenshot gallery (pure-CSS, no JS ships). Each entry is { src, alt }:
// src is relative to assets/img/, alt is required for accessibility. The first shot is
// shown large and the rest as one row of thumbnails under it, in a strip that scrolls
// sideways with a visible scrollbar when they don't fit (the user's choice, 2026-10-21,
// after RetroDB's own screenshot strip). The ‹ / › buttons beside the strip and the bar
// under it ship hidden; lightbox.js shows them only while the strip overflows, and the
// bar then stands in for the native scrollbar, which Firefox on Linux hides until
// hovered. Clicking a shot opens
// a full-screen :target lightbox with a ✕ close, backdrop-click close, and ‹ / › prev-
// next (stopping at the first and last shot). lightbox.js adds Escape and the arrow
// keys, and moves the keyboard focus into the open panel and back; without it the visible
// controls and the browser Back button do. The panels are returned apart from the gallery
// because they go outside <main>: inside it they would sit in its layer, under the header,
// the footer and the consent bar. Empty/absent screenshots → no section at all.
function renderScreenshots(p) {
  const shots = Array.isArray(p.screenshots) ? p.screenshots : [];
  if (!shots.length) return { html: "", panels: "" };
  const n = shots.length;
  const lbId = (i) => `lb-${p.slug}-${i + 1}`;

  const shotLink = (s, i) => {
    const src = `/assets/img/${esc(s.src)}`;
    const alt = esc(s.alt || `${p.name} screenshot`);
    return `<a class="shot${i === 0 ? " shot--lead" : ""}" href="#${lbId(i)}" aria-label="Enlarge screenshot ${i + 1} of ${n}: ${alt}"><img src="${src}" alt="${alt}" loading="lazy"></a>`;
  };
  const strip =
    n > 1
      ? `<div class="shots__row">
        <button type="button" class="shots__arrow shots__arrow--prev" aria-label="Scroll screenshots left" hidden>‹</button>
        <div class="shots__track">
          <div class="shots__strip">${shots.slice(1).map((s, i) => shotLink(s, i + 1)).join("")}</div>
          <div class="shots__bar" aria-hidden="true" hidden><div class="shots__thumb"></div></div>
        </div>
        <button type="button" class="shots__arrow shots__arrow--next" aria-label="Scroll screenshots right" hidden>›</button>
      </div>`
      : "";
  const thumbs = shotLink(shots[0], 0) + strip;

  // One lightbox panel per shot. Prev/next stop at the ends, as in RetroDB's own
  // viewer: the first shot has no ‹ and the last has no ›.
  const boxes = shots
    .map((s, i) => {
      const src = `/assets/img/${esc(s.src)}`;
      const alt = esc(s.alt || `${p.name} screenshot`);
      const nav =
        (i > 0
          ? `<a class="lightbox__nav lightbox__prev" href="#${lbId(i - 1)}" aria-label="Previous screenshot">‹</a>`
          : "") +
        (i < n - 1
          ? `<a class="lightbox__nav lightbox__next" href="#${lbId(i + 1)}" aria-label="Next screenshot">›</a>`
          : "");
      return `<div class="lightbox" id="${lbId(i)}" role="dialog" aria-label="Screenshot ${i + 1} of ${n}: ${alt}">
          <a class="lightbox__backdrop" href="#screenshots" aria-label="Close screenshot viewer" tabindex="-1"></a>
          <figure class="lightbox__inner">
            <img class="lightbox__img" src="${src}" alt="${alt}">
            <figcaption class="lightbox__cap"><span class="lightbox__count">${i + 1} / ${n}</span>${alt}</figcaption>
          </figure>
          <a class="lightbox__close" href="#screenshots" aria-label="Close screenshot viewer">✕</a>
          ${nav}
        </div>`;
    })
    .join("");

  const html = `<section class="shots-sec" id="screenshots" aria-labelledby="shots-h">
      <h2 class="section-label" id="shots-h">Screenshots</h2>
      <div class="shots">${thumbs}</div>
    </section>`;
  return { html, panels: `<div class="lightboxes">${boxes}</div>` };
}

// Optional demo video: { src, poster, caption, title }, both paths relative to
// assets/video/, or an array of them when one video can't show everything. Native
// <video controls> — no player library, no JS. It never autoplays: motion the visitor
// didn't ask for is a barrier, and a poster keeps the layout stable. The screencasts are
// silent, so `caption` IS the text alternative (WCAG 1.2.1 video-only) — it is required
// and sits under the player in a no-JS <details> fold-out inside the <figcaption>, closed
// until opened, so a long one does not push the page down. `title` heads each video when
// there are several, and names it in the fold-out's summary.
function renderVideo(p) {
  const vids = [].concat(p.video || []).filter((v) => v?.src);
  if (!vids.length) return "";
  const figures = vids
    .map((v) => {
      const url = `/assets/video/${esc(v.src)}`;
      const poster = v.poster ? ` poster="/assets/video/${esc(v.poster)}"` : "";
      const title = vids.length > 1 && v.title ? v.title : "";
      const head = title ? `<h3 class="demo__title">${esc(title)}</h3>\n        ` : "";
      const label = title ? `${title} (${p.name})` : `${p.name} demo video`;
      return `<figure class="demo">
        ${head}<video class="demo__video" src="${url}"${poster} controls preload="none" playsinline aria-label="${esc(
        label
      )}">
          <p>Your browser can't play this video. <a href="${url}">Download it (MP4)</a> instead.</p>
        </video>
        <figcaption class="demo__cap"><details class="reveal">
          <summary class="reveal__btn"><span class="reveal__more">${esc(
            title ? `Read what “${title}” shows` : "Read what the video shows"
          )}</span><span class="reveal__less">Hide the description</span></summary>
          <p>${esc(v.caption)}</p>
        </details></figcaption>
      </figure>`;
    })
    .join("\n      ");
  return `<section class="demo-sec" id="demo" aria-labelledby="demo-h">
      <h2 class="section-label" id="demo-h">Demo</h2>
      ${figures}
    </section>`;
}

// How much About copy to show before the reveal, in characters of visible text, and
// how small a tail has to be before hiding it is not worth a click. Anything shorter
// than the budget is shown whole with no reveal at all, which is most projects: the
// copy in src/about/ is written to be read, so it is short enough that hiding half of
// it would be the wrong instinct. The reveal is here for the few engine-sized entries
// that genuinely run long, and it no-ops for everything else.
const ABOUT_BUDGET = 4000;
const ABOUT_TAIL_MIN = 400;

// Split the rendered About copy into an always-visible opening and a remainder tucked
// behind a no-JS <details> reveal. Returns the whole thing with no reveal when the copy
// fits the budget, or when what would be hidden is too small to be worth a click.
function splitAbout(html) {
  const blocks = topLevelBlocks(html);
  let used = 0;
  let i = 0;
  while (i < blocks.length && used < ABOUT_BUDGET) {
    used += textLength(blocks[i]);
    i++;
  }
  const rest = blocks.slice(i).join("");
  if (textLength(rest) < ABOUT_TAIL_MIN) return { lede: html, rest: "" };
  return { lede: blocks.slice(0, i).join(""), rest };
}

function aboutPanel(p, aboutHtml) {
  const { lede, rest } = splitAbout(aboutHtml);
  const inner = rest
    ? `<div class="prose reveal__lede">${lede}</div>
        <details class="reveal">
          <summary class="reveal__btn"><span class="reveal__more">Read the rest</span><span class="reveal__less">Show less</span></summary>
          <div class="prose">${rest}</div>
        </details>`
    : `<div class="prose">${lede}</div>`;
  return `<section class="panel panel--about" id="about" aria-labelledby="about-h">
        <h2 class="section-label" id="about-h">About ${esc(p.name)}</h2>
        ${inner}
      </section>`;
}

// The latest release's notes, on the project page. The link below them goes to this
// site's own changelog page for the project — not to GitHub's releases list, which is
// where it used to send people to read the rest of their own history.
function changelogPanel(p, release, history) {
  // Counted from the release shown: a newer pre-release sits above it in the history. The
  // changelog page exists whenever there are two versions, so the link does too.
  const shown = history.findIndex((r) => r.version === release.version);
  const older = history.length - 1 - shown;
  const more =
    history.length > 1
      ? `<p class="panel__more"><a class="btn btn--ghost" href="${esc(
          changelogPath(p)
        )}">Full changelog${older > 0 ? ` · ${older} earlier release${older === 1 ? "" : "s"}` : ""} →</a></p>`
      : "";
  return `<section class="panel panel--changelog" id="whatsnew" aria-labelledby="cl-h">
        <h2 class="section-label" id="cl-h">What's new · ${esc(release.version)}${
          release.dateISO ? ` <span class="rel__date">${esc(dateLabel(release.dateISO))}</span>` : ""
        }</h2>
        <div class="prose">${
          release.notesHtml || `<p>${noNotes(release)}</p>`
        }</div>
        ${more}
      </section>`;
}

// The "What's new" panel for a project that keeps a changelog but has cut no release.
// It leads with the newest version in that file rather than a release tag, because there
// is no tag — and it says "version" rather than implying a download exists.
function changelogFilePanel(p, history) {
  const newest = history[0];
  const older = history.length - 1;
  const more =
    older > 0
      ? `<p class="panel__more"><a class="btn btn--ghost" href="${esc(
          changelogPath(p)
        )}">Full changelog · ${older} earlier version${older === 1 ? "" : "s"} →</a></p>`
      : "";
  return `<section class="panel panel--changelog" id="whatsnew" aria-labelledby="cl-h">
        <h2 class="section-label" id="cl-h">What's new · ${esc(newest.version)}${
          newest.dateISO ? ` <span class="rel__date">${esc(dateLabel(newest.dateISO))}</span>` : ""
        }</h2>
        <div class="prose">${newest.notesHtml}</div>
        ${more}
      </section>`;
}

// A project's heading, on its page and its changelog: the project's logo where it has
// one, its name in text otherwise. The logo sits inside the <h1> with the name as its
// alt, so the heading still reads "Perch" to a screen reader and in the document
// outline, only now in the project's own lettering.
function detailTitle(p) {
  if (!p.logo) return `<h1>${esc(p.name)}</h1>`;
  return `<h1 class="detail-logo"><img src="/assets/img/${esc(p.logo)}" alt="${esc(p.name)}"></h1>`;
}

function projectPage(p, { aboutHtml, release, history = [], support = [] }) {
  const published = isPublished(p);
  const hasRelease = Boolean(release);
  const fork =
    p.isFork && p.upstream
      ? `<a href="${esc(repoUrl(p.upstream))}" target="_blank" rel="noopener noreferrer">forked from ${esc(
          p.upstream
        )}</a>`
      : "";
  // The date is what says whether "latest" means last week or last year, so it sits
  // beside the version rather than only in the What's new heading further down.
  const version = hasRelease
    ? `<span class="version">Latest: <strong>${esc(release.version)}</strong>${
        release.dateISO
          ? ` <span class="version__date">&middot; <time data-localise datetime="${esc(
              release.dateISO
            )}">${esc(release.dateISO)}</time></span>`
          : ""
      }</span>`
    : "";

  // Every project has About copy, published or not — an unreleased project is exactly
  // the one a visitor knows least about, so telling them only "coming soon" wasted the
  // page. The notice sits ABOVE the copy rather than replacing it.
  const soon = !published
    ? `<div class="callout"><strong>Coming soon.</strong> This project isn't published for
        download yet — check back soon.${
          p.repo
            ? ` <a href="${esc(
                repoUrl(p.repo)
              )}" target="_blank" rel="noopener noreferrer">Follow development on GitHub →</a>`
            : ""
        }</div>`
    : "";
  // About first, then the changelog ("What's new") — newcomers read what the project is
  // before what changed last release.
  // A project with no release can still have a changelog — two here keep a CHANGELOG.md
  // and have cut none — so the panel keys on having history, not on having a download.
  const whatsNew = hasRelease
    ? changelogPanel(p, release, history)
    : history.length
      ? changelogFilePanel(p, history)
      : "";
  // Every page asks, and says why, right under the download buttons where every visitor
  // looks; at the foot of the page nobody read it. A fork's donations fund this fork, not
  // its upstream, so its note says so.
  const supportNote = `${p.name} is free and open source. Donations pay for the time it takes to fix bugs, add features and keep it working as computers change. If it's useful to you, any amount helps.${
    p.isFork && p.upstream
      ? ` This supports the work on this fork, not the original ${p.upstream} project.`
      : ""
  }`;
  const supportHtml = support.length
    ? renderSupport(support, { heading: `Support ${p.name}`, note: supportNote })
    : "";
  const body = `${soon}
      ${aboutPanel(p, aboutHtml)}
      ${whatsNew}`;

  // The demo video then the screenshots lead the page (the hook), then the body — a
  // moving tour beats a still, and a still beats prose. Jump nav only links to sections
  // that actually exist on this page.
  const videoHtml = renderVideo(p);
  const { html: shotsHtml, panels } = renderScreenshots(p);
  const navTargets = [];
  if (videoHtml) navTargets.push(["demo", "Demo"]);
  if (shotsHtml) navTargets.push(["screenshots", "Screenshots"]);
  navTargets.push(["about", "About"]);
  if (whatsNew) navTargets.push(["whatsnew", "What's new"]);
  const jump =
    navTargets.length >= 2
      ? `<nav class="jump" aria-label="Jump to a section">${navTargets
          .map(([id, label]) => `<a href="#${id}">${esc(label)}</a>`)
          .join("")}</nav>`
      : "";

  // The tagline is the page's own one-line answer to "what is this?" — without it the
  // page jumped from a two-word title straight to the download buttons, and the only
  // description a visitor got was whatever the About copy opened with. The status shows
  // once, as the pill; a fork's credit to its upstream sits on the same line.
  const content = `
    <section class="detail-head">
      ${detailTitle(p)}
      <p class="detail-tagline">${esc(p.tagline)}</p>
      <div class="detail-sub">${statusPill(p)}${platformTags(p)}${version}${
    fork ? `<span class="fork">${fork}</span>` : ""
  }</div>
      ${actionButtons(p, release)}
    </section>
    ${supportHtml}
    ${jump}
    ${videoHtml}
    ${shotsHtml}
    ${body}`;

  return basePage({
    title: p.name,
    description: p.tagline,
    canonical: published ? `${ORIGIN}/p/${p.slug}.html` : undefined,
    content,
    section: "projects",
    back: { href: "/", label: "All projects" },
    lightbox: panels,
    // Marks the visitor's own system's download button; only where a release has files.
    download: hasRelease && p.status !== "soon",
    // The version line carries a release date; the script rewrites it to the reader's own
    // system format. Only loaded where there is one — an unreleased project has no date.
    dates: hasRelease && Boolean(release.dateISO),
    jsonLd: published ? softwareLd(p, release) : null,
  });
}

// schema.org's applicationCategory for each landing-page group. Search engines read it
// to decide which kind of rich result a page can have.
const LD_CATEGORY = {
  engines: "DeveloperApplication",
  games: "GameApplication",
  emulation: "GameApplication",
  media: "MultimediaApplication",
  utilities: "UtilitiesApplication",
};

// What a search engine is told about one published project: the same facts the page
// shows, and nothing it does not. Every project here is free, and the offer says so.
function softwareLd(p, release) {
  const url = `${ORIGIN}/p/${p.slug}.html`;
  const ld = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: p.name,
    description: p.tagline,
    url,
    applicationCategory: LD_CATEGORY[p.category] || "UtilitiesApplication",
    operatingSystem: p.platforms.map((pl) => PLATFORM[pl] || pl).join(", "),
    author: { "@type": "Person", name: "Anthony Schemel" },
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    downloadUrl: url,
  };
  if (release) {
    ld.softwareVersion = release.version.replace(/^v/, "");
    if (release.dateISO) ld.dateModified = release.dateISO;
  }
  const shot = Array.isArray(p.screenshots) && p.screenshots[0];
  if (shot) ld.screenshot = `${ORIGIN}/assets/img/${shot.src}`;
  return ld;
}

// One project's whole release history, on this site. This page is the reason the build
// keeps every release rather than only the newest: the "All releases on GitHub →" link
// it replaced was the last place a visitor had to leave the site to read something we
// already had in hand.
//
// Each entry is a heading a URL can point at (#v1-4-0), so a release note elsewhere —
// a blog post, an issue reply — can link straight to the version it is talking about.
function changelogPage(p, history) {
  const anchorFor = (v) => `v${normalizeVersion(v).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;

  const entries = history
    .map((r) => {
      const tag = r.prerelease ? `<span class="rel__pre">Pre-release</span>` : "";
      const date = r.dateISO
        ? `<time class="rel__date" datetime="${esc(r.dateISO)}">${esc(dateLabel(r.dateISO))}</time>`
        : "";
      const subtitle = r.title ? `<p class="rel__title">${esc(r.title)}</p>` : "";
      return `      <article class="rel" id="${esc(anchorFor(r.version))}">
        <h2 class="rel__v">${esc(r.version)}${tag}</h2>
        ${date}
        ${subtitle}
        <div class="prose">${
          r.notesHtml || `<p class="rel__empty">${noNotes(r)}</p>`
        }</div>
      </article>`;
    })
    .join("\n");

  const n = history.length;
  const content = `
    <section class="detail-head">
      <p class="kicker">Changelog</p>
      ${detailTitle(p)}
      <p class="detail-tagline">Every release, newest first — ${n} in total.</p>
      <div class="actions">
        <a class="btn btn--primary" href="/p/${esc(p.slug)}.html">Back to ${esc(p.name)}</a>
        ${issueButton(p)}
      </div>
    </section>
    <div class="changelog">
${entries}
    </div>`;

  return basePage({
    title: `${p.name} changelog`,
    description: `Release notes for every version of ${p.name}.`,
    canonical: `${ORIGIN}${changelogPath(p)}`,
    content,
    section: "projects",
    back: { href: `/p/${p.slug}.html`, label: p.name },
  });
}

// ------------------------------------------------------------------------- blog
// Posts come from src/posts/*.md via lib/posts.mjs. A post names the projects it
// covers by slug; each becomes a chip linking to that project's page. An unknown
// slug is a typo rather than a reason to fail the build, so it warns and is dropped.
function postProjectChips(post, bySlug) {
  const chips = post.projects
    .map((slug) => {
      const p = bySlug.get(slug);
      if (!p) {
        console.warn(`! blog/${post.slug}: no project with slug "${slug}" — chip omitted`);
        return "";
      }
      return `<a class="chip" href="/p/${esc(p.slug)}.html">${esc(p.name)}</a>`;
    })
    .filter(Boolean)
    .join("");
  return chips ? `<p class="post__tags">${chips}</p>` : "";
}

function postMeta(post) {
  return `<p class="post__date"><time datetime="${esc(post.dateISO)}">${esc(
    post.dateLabel
  )}</time></p>`;
}

function blogIndexPage(posts, bySlug) {
  const items = posts
    .map(
      (post) => `        <li class="postlist__item">
          ${postMeta(post)}
          <h2 class="postlist__title"><a href="${esc(post.url)}">${esc(post.title)}</a></h2>
          <p class="postlist__sum">${esc(post.summary)}</p>
          ${postProjectChips(post, bySlug)}
        </li>`
    )
    .join("\n");
  const content = `
    <section class="blog-head">
      <p class="kicker">The log</p>
      <h1>What I've been building</h1>
      <p class="tagline">A note every week or two on what actually changed across the
        projects — what shipped, what broke, and what the fix turned out to be.</p>
      <p class="blog-head__feed"><a href="/blog/feed.xml">Follow by RSS →</a></p>
    </section>
    <ol class="postlist">
${items}
    </ol>`;
  return basePage({
    title: "The log",
    description:
      "A weekly development log from Ants Projects Hub — what shipped across the " +
      "engine, the games, the emulation tools and the desktop utilities.",
    canonical: `${ORIGIN}/blog/`,
    content,
    section: "blog",
    feed: true,
  });
}

function blogPostPage(post, bySlug, { prev, next }) {
  // prev = older, next = newer. Both are plain links, so the pair is a working
  // archive walk with no JavaScript and no index page round-trip.
  const around = [
    next ? `<a class="post__prevnext" href="${esc(next.url)}">← ${esc(next.title)}</a>` : "",
    prev ? `<a class="post__prevnext post__prevnext--older" href="${esc(prev.url)}">${esc(prev.title)} →</a>` : "",
  ]
    .filter(Boolean)
    .join("");
  const content = `
    <article class="post">
      <header class="post__head">
        ${postMeta(post)}
        <h1>${esc(post.title)}</h1>
        <p class="post__sum">${esc(post.summary)}</p>
        ${postProjectChips(post, bySlug)}
      </header>
      <div class="prose post__body">${post.html}</div>
    </article>
    ${around ? `<nav class="post__nav" aria-label="More posts">${around}</nav>` : ""}`;
  return basePage({
    title: post.title,
    description: post.summary,
    canonical: `${ORIGIN}${post.url}`,
    content,
    section: "blog",
    back: { href: "/blog/", label: "All posts" },
    feed: true,
  });
}

function rssFeed(posts) {
  const items = posts
    .map(
      (post) => `    <item>
      <title>${esc(post.title)}</title>
      <link>${ORIGIN}${post.url}</link>
      <guid isPermaLink="true">${ORIGIN}${post.url}</guid>
      <pubDate>${post.date.toUTCString()}</pubDate>
      <description>${esc(post.summary)}</description>
    </item>`
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Ants Projects Hub — the log</title>
    <link>${ORIGIN}/blog/</link>
    <atom:link href="${ORIGIN}/blog/feed.xml" rel="self" type="application/rss+xml"/>
    <description>What shipped this week across Anthony Schemel's projects.</description>
    <language>en</language>
${items}
  </channel>
</rss>
`;
}

// ---- Keeping the privacy notice honest --------------------------------------
// Three facts about analytics live in exactly one place each:
//
//   the measurement ID   → src/projects.json (analytics.measurementId)
//   what the tag does    → src/assets/analytics.js
//   what visitors are told → privacyPage() below, in prose
//
// The first flows through the build to the page, so it can never drift. The other two
// are the same fact written twice — once as code, once as English — and English is the
// one thing no compiler checks. So check it here. If someone switches ad personalisation
// back on, or points the tag at a host the CSP does not allow, the build stops instead
// of publishing a privacy notice that has quietly become false.
//
// Adding a claim to the privacy page? Add its guard here in the same edit.
const ANALYTICS_CLAIMS = [
  {
    // "Nothing is measured": Google loads only after Accept, now or on an earlier visit.
    needle: `if (choice === "granted") {
    granted = true;
    loadGA();`,
    claim: "the privacy page says nothing loads unless you accepted",
  },
  {
    needle: "if (granted) loadGA();",
    claim: "the privacy page says nothing loads until you press Accept",
  },
  {
    // "Google Signals and ad personalisation are both disabled"
    needle: "allow_google_signals: false",
    claim: "the privacy page says Google Signals is disabled",
  },
  {
    needle: "allow_ad_personalization_signals: false",
    claim: "the privacy page says ad personalisation is disabled",
  },
  {
    // "No other third-party scripts" — one allowed origin, and the CSP must permit it.
    needle: "https://www.googletagmanager.com/gtag/js",
    claim: "the privacy page names googletagmanager as the only third party",
  },
  {
    // "records when you press a Download button: which project and which system"
    needle: `window.gtag("event", "download_click", {
      project: a.getAttribute("data-dl-project"),
      platform: a.getAttribute("data-dl-platform"),
    });`,
    claim: "the privacy page says a download click sends only the project and the system",
  },
];

async function assertAnalyticsContract() {
  const src = await readFile(join(ROOT, "src/assets/analytics.js"), "utf8");
  const broken = ANALYTICS_CLAIMS.filter((c) => !src.includes(c.needle)).map(
    (c) => `  - ${c.claim}, but analytics.js no longer contains "${c.needle}"`
  );
  // The two gates above are the only ways in. A third call would load Google unasked.
  const calls = (src.match(/\bloadGA\(\)/g) || []).length - 1; // less its definition
  if (calls !== 2) broken.push(`  - analytics.js calls loadGA() ${calls} times, not only from its two consent checks`);
  // Every third-party host the script fetches should be one the CSP already names, or
  // the tag is blocked at runtime and the site silently stops counting. This is a
  // substring check, not a CSP evaluator: it reliably catches a NEW host nobody
  // allowed, which is the case worth stopping the build for. It can wave through an
  // apex that a *.wildcard entry would not actually match — that fails loudly in the
  // browser instead. It also reads URLs out of comments, so a commented-out host still
  // has to be allowed; that errs toward stopping, which is the right direction.
  for (const url of src.match(/https:\/\/[a-z0-9.-]+/gi) || []) {
    const host = new URL(url).host;
    if (!CSP.includes(host)) {
      broken.push(`  - analytics.js fetches ${host}, which the CSP in lib/templates.mjs does not allow`);
    }
  }
  if (broken.length) {
    throw new Error(
      `Analytics and the privacy page disagree:\n${broken.join("\n")}\n` +
        `Fix the code, or update privacyPage() in build.mjs and its guard in ANALYTICS_CLAIMS.`
    );
  }
}

// The page the consent bar links to. Written plainly and kept short: a privacy notice
// nobody can read is the same as no privacy notice. It describes what the site actually
// does — one analytics tag, opt-in — and is the only page that would need editing if
// that ever changed.
// An app's own privacy policy, from src/policies/<slug>.md. Not the site's /privacy/
// notice: this one describes what the app does on the user's computer.
function appPolicyPage(p, html) {
  return basePage({
    title: `${p.name} privacy policy`,
    description: `What ${p.name} does with your information.`,
    canonical: `${ORIGIN}${policyPath(p)}`,
    section: "projects",
    back: { href: `/p/${p.slug}.html`, label: p.name },
    content: `<article class="post">
      <header class="post__head">
        <h1>${esc(p.name)} privacy policy</h1>
      </header>
      <div class="prose post__body">${html}</div>
    </article>`,
  });
}

function privacyPage(hasAnalytics) {
  return basePage({
    title: "Privacy",
    description: hasAnalytics
      ? "What this site collects: nothing at all unless you accept analytics, and only page-level statistics if you do."
      : "What this site collects: nothing.",
    canonical: `${ORIGIN}/privacy/`,
    back: { href: "/", label: "All projects" },
    content: `<article class="post">
      <header class="post__head">
        <h1>Privacy</h1>
        <p class="post__sum">${
          hasAnalytics
            ? `The short version: this site collects nothing about you
        unless you press Accept, and you can change your mind at any time.`
            : "The short version: this site collects nothing about you."
        }</p>
      </header>
      <div class="prose post__body">
        ${hasAnalytics ? `<h2>If you decline, or ignore the bar</h2>
        <p>Nothing is measured. No analytics script is downloaded, no cookie is set, and
        no request goes to Google. Your choice is stored in your own browser, so the bar
        stops asking.</p>

        <h2>If you accept</h2>
        <p>The site loads <strong>Google Analytics 4</strong>, which records
        page-level statistics: which pages are opened, roughly where in the world the
        visit came from, whether it was a phone or a desktop, and which site linked
        here. It sets a cookie so repeat visits in the same browser are counted as one
        person rather than several.</p>
        <p>It also records when you press a Download button: which project and which
        system the download was for. Nothing else about the click is sent.</p>
        <p>Google receives your IP address, as any web server must in order to answer
        a request. Google Analytics 4 uses it to work out an approximate location and
        then discards it — it is not stored against the visit. Advertising features are
        switched off: Google Signals and ad personalisation are both disabled, so the
        data is not used to build an advertising profile of you.</p>
        <p>It is used for one thing: knowing which projects people actually look at.</p>` : ""}

        <h2>What the site never does</h2>
        <ul>
          <li>No accounts, no sign-in, no contact form, no newsletter.</li>
          <li>No advertising, and nothing sold or shared with anyone.</li>
          <li>No ${hasAnalytics ? "other " : ""}third-party scripts. Screenshots, videos and styling are all
          served from this domain.</li>
        </ul>
        <p>One exception to that last point: a project's release notes, on its page and in its
        changelog, may show a picture from another website. Your browser then fetches it from
        there, so that website sees your IP address, as any website you visit does.</p>

        ${hasAnalytics ? `<h2>Changing your mind</h2>
        <p>Use the <strong>Cookie settings</strong> link at the bottom of any page. It
        brings the bar back, and whichever button you press takes effect immediately.
        Clearing your browser's site data for this domain also resets the choice and
        removes the Google cookie.</p>` : ""}

        <h2>Hosting</h2>
        <p>The site is static and hosted on GitHub Pages, which keeps its own server
        logs. The source is
        <a href="https://github.com/milnet01">public on GitHub</a>.</p>

        <h2>Contact</h2>
        <p>Questions about any of this: open an issue on
        <a href="https://github.com/milnet01">the GitHub profile</a>.</p>
      </div>
    </article>`,
  });
}

function notFoundPage() {
  return basePage({
    title: "Not found",
    description: "Page not found.",
    content: `<section class="notfound">
      <h1>404</h1>
      <p class="tagline">That page wandered off. Let's get you back.</p>
      <p><a class="btn btn--primary" href="/">← Back to all projects</a></p>
    </section>`,
  });
}

// --------------------------------------------------- About copy vs. the releases
// An About page is hand-written; the release history is not. So the two drift — a page
// saying "no download yet" outlives the release that gave it one. Slipcase's page said
// exactly that after it had shipped, and only a person reading the site caught it.
//
// Only the contradiction a machine can see is checked: a claim of being unpublished on
// a project the build has just fetched a release for. No About page states a version
// number, so nothing here reads one — add that check when one does.
//
// This warns; it does not fail. The daily rebuild exists to keep release notes fresh and
// must not stop over a stale sentence. local-CI.sh fails on these lines instead, so the
// drift is caught before a person publishes rather than after.
const UNPUBLISHED_CLAIMS = [
  /not published yet/i,
  /not packaged for download/i,
  /no download yet/i,
  /there is no (?:package|download)/i,
];

function aboutDrift(p, aboutHtml, release) {
  if (!release?.version || !aboutHtml) return null;
  // Tags are stripped first, so a phrase broken across markup still reads as prose.
  const text = aboutHtml.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  const claim = UNPUBLISHED_CLAIMS.find((re) => re.test(text));
  if (!claim) return null;
  return `! about-drift: ${p.slug}: src/about/${p.slug}.md says "${text.match(claim)[0]}", `
    + `but ${p.repo} has released ${release.version}`;
}

// 1.0.0 means complete, so a project at or past it is `live` — the owner's rule. Slipcase
// sat at `wip` with 1.1.0 out. A pre-release tag (1.0.0-rc1) does not count: one version
// can be a beta while the project is not yet at 1.0.0. Below 1.0.0 the status is a
// judgment and nothing is checked. Warns here and is fatal in local-CI.sh, as above.
function statusDrift(p, release) {
  if (release?.prerelease) return null;
  const major = /^v?(\d+)\.\d+(?:\.\d+)?$/.exec(release?.version ?? "")?.[1];
  if (!major || Number(major) < 1 || p.status === "live") return null;
  return `! status-drift: ${p.slug}: status is "${p.status}" in src/projects.json, `
    + `but ${p.repo} has released ${release.version} — 1.0.0 or later is "live"`;
}

// A claimed OS whose button used to start a download and now falls back, because the latest
// release was cut without that build. Advisory everywhere, never fatal: the fix is in the
// other project's release, not in this repo, and a stop here would hold the whole site
// hostage to it. A project that has never shipped a file for an OS is not reported — its
// "Download source" button is the documented way to run it (see actionButtons).
function downloadGap(p, release) {
  if (!release || p.status === "soon") return null;
  const lost = p.platforms.filter(
    (pl) => release.shippedBefore?.includes(pl) && !pickAsset(release.assets, pl, p.assetMatch)
  );
  if (!lost.length) return null;
  const to = p.homepage ? "the project's homepage" : "the source zip";
  return `! download-gap: ${p.slug}: ${release.version} has no ${lost.join("/")} file, though an `
    + `earlier release had one — that button now falls back to ${to}`;
}

// The mistakes in projects.json that would break a page, quietly drop a project from the home
// page, or leave a picture or video without its text. In-repo faults, so they stop the build, unlike a failed GitHub read.
function assertProjects(projects) {
  const bad = [];
  for (const p of projects) {
    const need = (ok, what) => ok || bad.push(`  - ${p.slug}: ${what}`);
    need(CATEGORY[p.category], `category "${p.category}" is not one the home page has`);
    need(STATUS[p.status], `status "${p.status}" is not one the site has`);
    if (p.homepage) need(URL.canParse(p.homepage), `homepage "${p.homepage}" is not a web address`);
    for (const re of [].concat(p.assetMatch || [])) {
      try {
        new RegExp(re);
      } catch (err) {
        need(false, `assetMatch: ${err.message}`);
      }
    }
    for (const s of p.screenshots || []) need(s.alt?.trim(), `screenshot ${s.src} has no alt text`);
    for (const v of [].concat(p.video || []))
      if (v?.src) need(v.caption?.trim(), `video ${v.src} has no caption, its only text alternative`);
  }
  if (bad.length) throw new Error(`src/projects.json:\n${bad.join("\n")}`);
}

// ------------------------------------------------------------------------ main
async function main() {
  const data = JSON.parse(await readFile(join(ROOT, "src/projects.json"), "utf8"));
  const { projects, support, analytics } = data;

  // In-repo content is read before anything is written: a malformed post, or a project
  // whose About copy was never written, should fail the build before dist/ is wiped —
  // not halfway through generating it, which would leave a half-built site behind.
  const posts = await loadPosts(join(ROOT, "src/posts"));
  const about = await loadAbout(join(ROOT, "src/about"), projects);
  const policies = await loadPolicies(join(ROOT, "src/policies"), projects);
  const bySlug = new Map(projects.map((p) => [p.slug, p]));
  assertProjects(projects);
  if (analytics?.measurementId) await assertAnalyticsContract();

  await rm(DIST, { recursive: true, force: true });
  await mkdir(join(DIST, "p"), { recursive: true });
  await mkdir(join(DIST, "blog"), { recursive: true });
  await cp(join(ROOT, "src/assets"), join(DIST, "assets"), { recursive: true });

  // Client demo previews: every folder under src/demos/ is copied verbatim to /<name>/.
  // These are self-contained static sites shown to a client for feedback before they own
  // the hosting; they are NOT part of the hub and get no nav entry, card or sitemap row.
  // Each is temporary — delete the source folder when the client takes over hosting, and
  // this loop stops emitting it. Absent src/demos/ is normal and not an error.
  const demosDir = join(ROOT, "src/demos");
  let demoNames = [];
  try {
    demoNames = await readdir(demosDir);
  } catch (err) {
    if (err.code !== "ENOENT") throw err; // no src/demos/ at all is the normal case
  }
  for (const name of demoNames) {
    await cp(join(demosDir, name), join(DIST, name), { recursive: true });
  }

  // Fingerprint the stylesheet so every page's <link> carries ?v=<hash>; browsers then
  // re-fetch the CSS the moment its contents change, rather than serving a stale cache.
  const cssBytes = await readFile(join(ROOT, "src/assets/style.css"));
  setAssetVersion(createHash("sha256").update(cssBytes).digest("hex").slice(0, 8));

  // Analytics. Set before the first page is rendered — every page carries the tag, or
  // none does. An absent or empty measurementId emits no script and no consent bar.
  setAnalyticsId(analytics?.measurementId || "");

  // Project pages. The About copy is already in hand (in-repo, and a missing one has
  // failed the build long before here); only the release history is fetched, and a
  // GitHub failure there costs the changelog and the version, never the page.
  let enriched = 0;
  const driftWarnings = [];
  const releases = new Map();
  const histories = new Map();
  for (const p of projects) {
    let release = null;
    let history = [];
    if (isPublished(p)) {
      try {
        let listFailed, repoInfo;
        [{ release, history, listFailed }, repoInfo] = await Promise.all([
          fetchReleases(p.repo, p.assetMatch),
          ghJson(`/repos/${p.repo}`),
        ]);
        p.issuesOff = repoInfo?.has_issues === false;
        if (history.length) enriched++;
        if (listFailed) console.warn(`! ${p.slug}: release fetch failed (${listFailed}) — using fallback`);
      } catch (err) {
        console.warn(`! ${p.slug}: release fetch failed (${err.message}) — using fallback`);
      }
    }
    releases.set(p.slug, release);
    histories.set(p.slug, history);
    const drift = aboutDrift(p, about.get(p.slug), release);
    if (drift) driftWarnings.push(drift);
    const stale = statusDrift(p, release);
    if (stale) driftWarnings.push(stale);
    const gap = downloadGap(p, release);
    if (gap) driftWarnings.push(gap);
    await writeFile(
      join(DIST, "p", `${p.slug}.html`),
      projectPage(p, { aboutHtml: about.get(p.slug), release, history, support })
    );
    // The project's own changelog, so its history is readable without leaving the site.
    // Keyed on history rather than on a release: a project can keep a CHANGELOG.md and
    // have cut no release, and that history is exactly the one nobody else is showing.
    if (history.length > 1) {
      await mkdir(join(DIST, "p", p.slug), { recursive: true });
      await writeFile(join(DIST, "p", p.slug, "changelog.html"), changelogPage(p, history));
    }
  }

  // App privacy policies. Written for every project that has one, published or not:
  // the page must stay up even if a release fetch fails.
  for (const p of projects) {
    if (!policies.has(p.slug)) continue;
    await mkdir(join(DIST, "p", p.slug), { recursive: true });
    await writeFile(join(DIST, "p", p.slug, "privacy.html"), appPolicyPage(p, policies.get(p.slug)));
  }

  // Grouped rather than printed in the loop, so they are not lost among fetch warnings.
  for (const w of driftWarnings) console.warn(w);

  // Blog: index, one directory per post (so its URL is /blog/<slug>/), and the feed.
  for (const [i, post] of posts.entries()) {
    await mkdir(join(DIST, "blog", post.slug), { recursive: true });
    await writeFile(
      join(DIST, "blog", post.slug, "index.html"),
      // posts is newest-first, so the NEXT entry is the older post.
      blogPostPage(post, bySlug, { prev: posts[i + 1], next: posts[i - 1] })
    );
  }
  await writeFile(join(DIST, "blog", "index.html"), blogIndexPage(posts, bySlug));
  await writeFile(join(DIST, "blog", "feed.xml"), rssFeed(posts));

  // Landing (built after enrichment so each card can show its latest release version)
  await writeFile(join(DIST, "index.html"), landingPage(projects, support, releases, posts));

  // Privacy notice — the destination of the consent bar's link and the footer.
  await mkdir(join(DIST, "privacy"), { recursive: true });
  await writeFile(join(DIST, "privacy", "index.html"), privacyPage(Boolean(analytics?.measurementId)));

  // 404, CNAME, robots, sitemap
  await writeFile(join(DIST, "404.html"), notFoundPage());
  await writeFile(join(DIST, "CNAME"), "antsprojectshub.co.za\n");
  // Google Search Console site-ownership token — served at the domain root so
  // the "HTML file" verification method resolves. Written by the build because
  // dist/ is wiped and regenerated on every deploy.
  await writeFile(
    join(DIST, "google26e8bc6a1b61c6cf.html"),
    "google-site-verification: google26e8bc6a1b61c6cf.html"
  );
  // Client demos are disallowed: each mirrors a client's real site, so letting it be
  // indexed puts duplicate content on a domain they do not own and competes with the
  // site it is previewing. One Disallow per demo folder, derived from the same list
  // the copy loop used, so adding or removing a demo needs no edit here.
  const demoDisallow = demoNames.map((name) => `Disallow: /${name}/\n`).join("");
  await writeFile(
    join(DIST, "robots.txt"),
    `User-agent: *\nAllow: /\n${demoDisallow}Sitemap: ${ORIGIN}/sitemap.xml\n`
  );
  const urls = [`${ORIGIN}/`]
    .concat(projects.filter(isPublished).map((p) => `${ORIGIN}/p/${p.slug}.html`))
    // Only projects that actually got a release history have a changelog page written.
    // Only projects whose history was long enough to earn a page of its own.
    .concat(
      projects
        .filter((p) => (histories.get(p.slug) || []).length > 1)
        .map((p) => `${ORIGIN}${changelogPath(p)}`)
    )
    .concat(projects.filter((p) => policies.has(p.slug)).map((p) => `${ORIGIN}${policyPath(p)}`))
    .concat(posts.length ? [`${ORIGIN}/blog/`] : [])
    .concat(posts.map((post) => `${ORIGIN}${post.url}`))
    .concat([`${ORIGIN}/privacy/`]);
  await writeFile(
    join(DIST, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
      urls.map((u) => `  <url><loc>${u}</loc></url>`).join("\n") +
      `\n</urlset>\n`
  );

  console.log(
    `Built ${projects.length} projects (${enriched} with a changelog${
      hasToken ? ", authenticated" : ", unauthenticated"
    }) and ${posts.length} blog post${posts.length === 1 ? "" : "s"} → dist/`
  );
}

main().catch((err) => {
  console.error("Build failed:", err);
  process.exit(1);
});
