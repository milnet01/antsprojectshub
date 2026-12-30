<!-- ants-roadmap-format: 1 -->
<!-- Generated from the Ants Terminal roadmap store. Edit it with roadmap_log; hand edits are discarded by the next write. -->
<!-- ants-roadmap-id-high-water: APHW=35 -->
# Ants Projects Hub — Roadmap

> **What this is:** the planned work for
> [antsprojectshub.co.za](https://antsprojectshub.co.za) and its private
> stats dashboard. Shipped work leaves this file and lands in
> [CHANGELOG.md](CHANGELOG.md).
>
> **Format:** Ants roadmap spec v1.1. Every actionable bullet carries a
> stable `APHW-NNNN` ID and the full field set — `Layman:`, `Kind:`,
> `Source:`, `Priority:`, `Lanes:`. **ID is identity, position is
> priority:** items are worked top-to-bottom within a section, whatever
> their numbers say. IDs are append-only and never reused.

**Legend**

- ✅ Done (shipped) · 🚧 In progress · 📋 Planned · 💭 Considered
- 🚫 Dropped (closed, not done)

**Themes**

- 🎨 Features · ⚡ Performance · 🖥 Platform & accessibility
- 🔒 Security · 🧰 Dev experience · 📚 Documentation
- 📦 Packaging · 🐛 Bug fixes · 🧹 Cleanup / debt · 🔍 Findings fold-in

**Priority bands**

- `1` CRITICAL · `2` HIGH · `3` MEDIUM · `4` LOW · `5` someday-maybe

---

## P01 — Dashboard readability (target: 2026-08)

**Theme:** make the private stats page easy to read at a glance. Today it
prints a lot of ink that carries no information — 52 `±0` markers and 11
flat sparklines on the 2026-08-03 page — and a lot of type below 12px.
Nothing here changes what is measured, only what the eye lands on.

### 🖥 Platform & accessibility

- ✅ [APHW-0001] **Raise the dashboard's minimum text size to ~0.8rem.**
  The delta lines and repo slugs are `.74rem` (`.d`, `.repo` in the CSS
  block of `stats.mjs:900` and `stats.mjs:898`), the `pre` / `archived`
  badges `.68rem` (`stats.mjs:916`) and the tile labels `.75rem`
  (`stats.mjs:860`) — roughly 11–12px. Nothing on the page is dense
  enough to need type that small, and the site owner is partially
  sighted, so this is a hard requirement rather than a preference. Raise
  the floor and let the page get taller; re-check contrast on
  `--text-dim` at the new sizes.
  **Layman:** Make the small print on the stats page big enough to read
  comfortably.
  Kind: accessibility.
  Source: in-session-2026-08-03.
  Priority: 2.
  Lanes: dashboard-css.
  Resolved (2026-08-05): floor raised to .8rem — .tile__label,
  .tbl thead th, .repo, .d and .flag; inline `code` to .95em. Contrast
  re-checked on --text-dim: 6.65:1 plain row, 6.20:1 striped, 5.20:1
  hovered (AA needs 4.5:1).

- ✅ [APHW-0004] **Give wide tables somewhere to scroll on a narrow screen.**
  "Audience & activity" is nine columns and the CSS has no
  horizontal-overflow rule anywhere — the only concession to small
  screens is a font-size drop at 720px (`stats.mjs:926`). On a phone or
  a half-width window the table simply crushes. Wrap each table in a
  scrollable container so the columns keep their width and the container
  scrolls instead. Keep the wrapper keyboard-reachable (`tabindex="0"`
  plus a label) so a scrollable region isn't mouse-only.
  **Layman:** Stop the widest tables from squashing on a small screen —
  let them slide sideways instead.
  Kind: ux.
  Source: in-session-2026-08-03.
  Priority: 3.
  Lanes: dashboard-css.
  Resolved (2026-08-05): scrollTable() wraps all four tables in a
  .tbl-scroll region (tabindex="0", role="region", aria-label); .tbl gets
  a 40rem floor so columns keep their width, .tbl--rel opts out. Captions
  are capped to the visible width and pinned left so prose still wraps to
  the screen — caught by the 390px capture, which showed them scrolling
  out of view on the first pass.

- ✅ [APHW-0005] **Make the row highlight visible enough to track a row across nine columns.**
  `.tbl tbody tr:hover` is
  `rgba(255,255,255,.03)` (`stats.mjs:885`) — a 3% wash that is
  effectively invisible. Tracking one project from its name across to
  its last-commit age is exactly when a row highlight earns its keep.
  Turn the hover up to something legible and consider faint zebra
  striping so rows stay separable without hovering. Both must stay clear
  of the amber/teal/rose status language so a highlighted row can never
  read as a warning.
  **Layman:** Make the row you're pointing at actually light up, so your
  eye doesn't slip a line on the wide tables.
  Kind: accessibility.
  Source: in-session-2026-08-03.
  Priority: 3.
  Lanes: dashboard-css.
  Resolved (2026-08-05): hover raised from 3% to 9% and faint 2.8%
  striping added. Layered as a background-image so the OS column tints
  (cell background-colours) show through rather than being painted over —
  measured on the render: an even row lifts 22,22,25 → 29,29,31 in a plain
  column and keeps its magenta bias in a tinted one. Neutral white, clear
  of the status language.

### 🎨 Signal over noise

- ✅ [APHW-0002] **Show nothing instead of `±0` when a figure hasn't moved.**
  `delta()` (`stats.mjs:276`) prints a `±0` span for every
  unchanged number: 52 of them on the current page. It doubles the
  height of every table row and buries the handful of real movements
  (finbreak's ▲+6). Return an empty string for the flat case and let the
  changes stand alone. Same reasoning as the blank OS cells shipped on
  2026-08-03 — a symbol for "nothing happened" is noise, not data. Keep
  the arrows and signs on real deltas: they must stay readable without
  colour.
  **Layman:** Hide the "±0" under every number that didn't change, so the
  ones that did change jump out.
  Kind: enhancement.
  Source: in-session-2026-08-03.
  Priority: 3.
  Lanes: stats.mjs.
  Resolved (2026-08-05): delta() returns "" for the flat and
  no-baseline cases; a new deltaLine() owns the <br> so an unchanged
  figure leaves no empty second line. 54 ±0 markers on the page → 0, and
  the real-delta path is unchanged (verified directly: delta(11,5) still
  renders ▲ +6).

- ✅ [APHW-0003] **Draw no sparkline when the series never moved.**
  `sparkline()` (`stats.mjs:284`) already returns nothing for a series
  shorter than two points, but a series of identical values still draws
  a dead-flat line — 11 of the 13 rows on the current page. A flat line
  looks like a measurement when it is really an absence. Return empty
  when min equals max, matching the blank-cell rule.
  **Layman:** Don't draw a flat trend line for projects whose numbers
  never changed — leave the space empty.
  Kind: enhancement.
  Source: in-session-2026-08-03.
  Priority: 3.
  Lanes: stats.mjs.
  Resolved (2026-08-05): sparkline() returns "" when min === max.
  13 lines on the page → 2, matching the 11 flat series the bullet
  counted. The `|| 1` span guard went with it — unreachable once min and
  max must differ.

### 🧹 Cleanup / debt

- ✅ [APHW-0006] **Tables ask for rounded corners and render square.**
  `.tbl` sets both `border-collapse: collapse` and `border-radius`
  (`stats.mjs:864`), and collapse defeats the radius — so the tables sit
  square-cornered next to round-cornered tiles and notes. Either drop
  the radius or switch to `border-collapse: separate` with
  `border-spacing: 0` and clipped corners. Cosmetic only; no numbers
  change.
  **Layman:** The tables are meant to have rounded corners but don't —
  make them match the rest of the page.
  Kind: fix.
  Source: in-session-2026-08-03.
  Priority: 4.
  Lanes: dashboard-css.
  Resolved (2026-08-05): .tbl switched to border-collapse: separate
  with border-spacing: 0 and overflow: hidden, so the radius survives;
  the last body row drops its bottom border where no tfoot follows, to
  stop it doubling against the table border. Confirmed on the render.

---

- ✅ [APHW-0021] **site-build.md calls googletagmanager.com the one third-party origin, but img-src allows any https host.**
  Found outside the gated change (the Demo videos bullet), so filed, not fixed.
  [Q1] .claude/rules/site-build.md, Analytics bullet ("`googletagmanager.com` is
  the one third-party origin allowed") and Security headers bullet ("The one
  third-party origin in the whole policy is `googletagmanager.com` in
  `script-src`, plus Google Analytics' collector in `connect-src`"). The CSP in
  lib/templates.mjs has `"img-src 'self' https:"`, which allows images from any
  https origin, for README images rewritten at build time. Its comment above the
  CSP array says the same "ONE third-party origin". A conformer could narrow
  img-src to match the rule and break README images. Fix: name the img-src
  exception at both places (and in the templates.mjs comment).
  Shipped 2026-10-21 in 554b154: both site-build.md bullets and the CSP
  comment in lib/templates.mjs name the img-src exception.
  **Layman:** The build rules say the site trusts only one outside website, but pictures may come from any secure website; the rule should say so.
  Kind: doc-fix.
  Source: review-contract-2026-10-19 site-build.md loop 2 lane a.

- ✅ [APHW-0024] **site-build.md says ants.gate.docsGlob never matches src/about/ or src/posts/, but the build also reads src/policies/.**
  Found outside the gated change (b9f2948, download changes), so filed, not fixed.
  [Q2] .claude/rules/site-build.md, The pre-push gate: "Each clone sets
  `ants.gate.docsGlob`, and it never matches `src/about/` or `src/posts/`,
  which the build reads", and "nothing else the gate runs reads those paths".
  build.mjs also reads src/policies/<slug>.md (loadPolicies; content.md lists
  it). Today's DOCS_GLOB in local-CI.sh matches none of src/, and the gate
  refuses any clone value that differs from DOCS_GLOB, so the risk is only to
  someone editing DOCS_GLOB by the rule's list. Fix: name src/policies/ too,
  or say "nothing under src/ the build reads".
  Resolved (2026-10-21): site-build.md now says the docs glob never
  matches anything under src/.
  **Layman:** The build rules list the folders the "docs only" shortcut must never skip, and one folder the site builds pages from is missing from that list.
  Kind: doc-fix.
  Source: review-contract-2026-10-19 site-build.md loop 4 lane d.

- ✅ [APHW-0025] **stats-dashboard.md: four rules outside the tabs change disagree with the code (accent colours, tray port source, rules-file paths, FILES vs TYPES).**
  Found outside the gated change (865ea34, dashboard tabs), so filed, not fixed.
  [Q1] .claude/rules/stats-dashboard.md, Colour bullet: "Each section owns an
  `--accent` (teal → violet down the page)" and "Those hues deliberately sit
  clear of the status language — amber means "look at this"". The CSS in
  stats.mjs has `[data-sec="att"] { --accent: var(--amber); }`, and the comment
  above the CSS block repeats the rule's claim. A conformer could recolour
  Attention to match the rule, or give a new section a status hue believing the
  rule allows it. Decide whether amber on Attention is intended: if so, name
  the exception in the bullet and the CSS comment; if not, change the code.
  Added from loop 2 (same run, same gate), each outside the change:
  [Q1] Port bullet: "The tray reads the port from the *unit's* environment
  ... never from its own." tray/ants-stats-tray.py resolve_port() loops
  `for source in (unit_env, own_env)` and accepts only 1024-65535, while
  serve.mjs uses any non-zero STATS_PORT unchecked. The comment above
  unit_environment() states the "never ours" intent, so code and rule
  diverge; decide which is canonical. Both lanes.
  [Q3] Frontmatter `paths:` omits lib/github.mjs, yet the token bullet
  ("`hasToken`/`tokenSource` are `export let` on purpose") governs that
  file, so a session editing only it never loads the rule. CLAUDE.md's
  list of auto-load triggers omits it too. Fix: add lib/github.mjs to
  both. Both lanes.
  [Q3] `.stats/` bullet: "Any new asset ... gets copied in and added to
  `FILES` too." serve.mjs sends `TYPES[ext]` as content-type and TYPES
  covers .html/.css/.js/.svg only; measured 2026-10-19, Node's writeHead
  throws ERR_HTTP_INVALID_HEADER_VALUE on an undefined header, so a
  .png added per the rule would fail. Fix: "...and its extension to
  TYPES if new." Lane b.
  Also, code collateral (not a doc fix): the lib/port.mjs header comment
  says an unusable STATS_PORT "still falls back to 4321"; only a
  non-number or zero does.
  Resolved (2026-10-21): the user kept amber on Notifications, now named as the exception in
  the rule and the CSS comment; the tray reads the port from the unit only, as the rule says;
  lib/github.mjs joined the rule's paths and CLAUDE.md's list; the .stats/ bullet names TYPES;
  the lib/port.mjs comment matches the code. The tray still ignores a port below 1024, which
  the server would use from STATS_PORT; left as is.
  **Layman:** The dashboard's colour rule says section colours never reuse the warning amber, but the "Needs attention" section does; one of the two should change.
  Kind: doc-fix.
  Source: review-contract-2026-10-19 stats-dashboard.md loop 1 lanes a and b.

- ✅ [APHW-0026] **macOS buttons that link an Apple Silicon-only build do not say so (Slipcase, Snatch, Rolodex).**
  Slipcase's assetMatch picks macos-arm64.dmg, Snatch ships only
  Snatch-arm64.dmg, Rolodex only rolodex-macos-arm64. The button meta
  line (fileType/fileSize in build.mjs) could add "Apple Silicon" when
  the file name says arm64. Found 2026-10-19; not raised with the user yet.
  Resolved (2026-10-21): macChip() in build.mjs adds "Apple Silicon" to a macOS button's
  meta line when the file name says arm64 or aarch64 and names no Intel or universal build.
  **Layman:** Someone with an older Intel Mac can download a Mac file that will not run on their computer.
  Kind: ux.
  Source: session-2026-10-19.

- ✅ [APHW-0027] **README.md's one-stop list omits two GitHub links site-build.md now lists.**
  site-build.md (contract review 2026-10-19) lists an unreleased
  project's "Follow development on GitHub" link and the footer profile
  link; README.md's visitor summary names neither. Low stakes.
  Resolved (2026-10-21): README.md names the development link and the
  footer profile link.
  **Layman:** The README's short list of links that go to GitHub is missing two small ones.
  Kind: doc-fix.
  Source: session-2026-10-19.

- ✅ [APHW-0028] **site-build.md defines projects.json download fields that CLAUDE.md sends readers to content.md for, and says build.mjs owns all data access.**
  Found outside the gated change (17000ed, the `installNotes` sentence),
  so filed, not fixed.
  [Q2] CLAUDE.md says "Field meanings and About rules:
  [`.claude/rules/content.md`]", but content.md defines none of
  `assetMatch`, `altDownloads` or `installNotes`; only site-build.md's
  Download links bullet does, and site-build.md's `paths:` frontmatter
  does not list `src/projects.json`, so it does not load when only that
  file is edited. An editor guessing `installNotes` keys (`"windows"` for
  `"win"`) gets no line and no error. Fix: define the three fields in
  content.md, or add `src/projects.json` to site-build.md's `paths:` and
  point CLAUDE.md at it.
  [Q2] .claude/rules/site-build.md, Modules, `build.mjs` entry: "Owns all
  data access and page-assembly logic", against `lib/about.mjs` "Data
  access and parsing only" and `lib/github.mjs` "shared GitHub I/O
  (`ghRequest`/`ghJson`)". A conformer adding a GitHub fetch could put it
  in build.mjs, where stats.mjs never sees it. Fix: build.mjs owns page
  assembly and calls the data access in `lib/about.mjs` and
  `lib/github.mjs`.
  Fixed 2026-10-21: content.md's Fields entry points to site-build.md's
  Download links bullet for the three download fields (one home kept
  there); the build.mjs Modules entry now says it owns page assembly and
  makes its GitHub requests through lib/github.mjs's ghJson.
  **Layman:** The build rules point people the wrong way twice: where to read what the download settings mean, and which file should fetch data from GitHub.
  Kind: doc-fix.
  Source: review-contract-2026-10-21 site-build.md loop 6 lanes c and d.

## P02 — What the numbers actually say (target: TBD)

**Theme:** the dashboard reports totals since forever and a 14-day
window it doesn't own. Both hide the thing worth knowing — whether
anything is picking up. The stored history already supports better
answers than the page asks of it.

### 🎨 Features

- ✅ [APHW-0007] **Surface the archived visitor history the dashboard is already collecting.**
  `updateHistory()` (`stats.mjs:188`) merges
  GitHub's daily traffic buckets into `.stats/history.json` precisely
  because GitHub deletes them after 14 days — and as of 2026-08-03 that
  archive holds 18–20 days per project going back to 2026-07-13, i.e.
  a week of data GitHub itself has already thrown away. Nothing on the
  page ever reads it: `trafficSection()` (`stats.mjs:381`) shows only
  the live 14-day figures. Add a view over the archive — a per-project
  trend, or "this fortnight vs the one before". Keep the "a failed fetch
  is never a zero" discipline: a day with no bucket is a gap, not a
  zero.
  **Layman:** You're quietly saving visitor numbers that GitHub deletes
  after two weeks, but the page never shows them. Put them on screen.
  Kind: feature.
  Source: in-session-2026-08-03.
  Priority: 2.
  Lanes: stats.mjs, dashboard-css.
  Resolved (2026-08-24): the Repo traffic section now carries two
  tables — "Last 14 days, live from GitHub" and "The longer record, from
  your archive". archiveTraffic() reads history.traffic and shows the
  last 14 archived days against the 14 before them, per project, with a
  sparkline over that project's whole held span. 41 days are archived
  today, 29 of them beyond what GitHub will still serve.
  Gaps stay gaps: windowSum() counts only days actually recorded, and a
  change is rendered ONLY where both windows recorded the same number of
  days — otherwise the row says "no comparison" rather than reporting a
  trend that is really a hole in the record. 4 of 17 projects say so.
  The window ends at the newest day ARCHIVED, never at today: GitHub's
  daily buckets run ~2 days behind the clock, and anchoring on now left
  every current window short and suppressed all 17 comparisons. That was
  caught on the first render, not by reading the code.
  The table is driven by every row rather than this run's successes, so
  a repo whose traffic call is denied or rate-limited still shows its
  recorded past.

- ✅ [APHW-0008] **Report downloads for a recent window, not just all-time.**
  Every download figure on the page is cumulative since the
  first release, so "finbreak: 23" can't distinguish a steady trickle
  from a dead project that had a good week in June. The dated snapshots
  in `.stats/history.json` (28 of them as of 2026-08-03) make "downloads
  in the last 7 / 30 days" straightforward to derive. Show it beside the
  all-time figure, and say plainly when the history is too short to fill
  the window rather than reporting a small number as if it were the
  answer.
  **Layman:** Add "downloads in the last week / month" next to the
  all-time totals, so you can tell what's picking up.
  Kind: feature.
  Source: in-session-2026-08-03.
  Priority: 2.
  Lanes: stats.mjs.
  Resolved (2026-08-24): a second table under Downloads — last 7 days,
  last 30 days, all time, and the date each project's record starts —
  plus a "Downloads (7d)" tile. Figures are differences between two dated
  readings of a cumulative counter, so a day the dashboard didn't run
  costs nothing; the opposite of the traffic archive below it, which sums
  per-day buckets and loses a missed day for good.

  Two decisions the first render forced. The window's near end is the
  newest reading, never the clock — anchoring on now would measure the
  window short for a project whose fetch failed this run and report the
  shortfall as a quiet week (the archiveTraffic bug, avoided here by
  construction). And "short" means shorter than the RECORD could manage,
  not shorter than the window: with a 27-day archive, marking every row
  "27 d of 30" was seventeen copies of one fact about the file, buried the
  four projects that really are short, and starved the 30-day total to "no
  data". The record's age is stated once above the table; a row is marked
  only when it has less than the rest, and only those rows leave the
  totals.

  A falling counter (an asset deleted or re-uploaded) says "an asset was
  removed" rather than printing a negative download count.

- ✅ [APHW-0009] **Rank "Needs attention" by how much it costs you.**
  `issuesSection()` (`stats.mjs:462`) emits one flat list, so "MAME
  Curator's download buttons fall back to the repo page" sits at the
  same weight as "Vestige Engine has no screenshots". The first is
  losing downloads today; the second is a nice-to-have. Split into
  broken-now versus incomplete, each with a count, and order within the
  list by severity. Colour must not be the only cue — the grouping and
  the wording carry it.
  **Layman:** Sort the "needs attention" list so the things actually
  costing you downloads sit above the cosmetic ones.
  Kind: enhancement.
  Source: in-session-2026-08-03.
  Priority: 3.
  Lanes: stats.mjs.
  Resolved (2026-08-24): two groups — ⚠ Broken now, and Incomplete —
  ordered within by cost. A claimed OS with no matching release file
  first (the site advertises a download it can't deliver), then missing
  alt text (the build substitutes a generic description rather than
  failing, so a live page tells a screen-reader visitor nothing), then
  release files reachable only from GitHub. Below the line: no
  screenshots, then unused image files.

  Grouping and wording carry it, per the dashboard's colour rule — the ⚠
  and the word "broken" read in greyscale and the amber only reinforces
  them. An empty group is omitted rather than headed "(0)".

  The count is of things to FIX, not of bullets. "No screenshots" is one
  line covering thirteen projects, and the first render headed it
  "Incomplete (1)". Each line now carries how many things it is about and
  the heading sums them, so the total is traceable to the list under
  it.

---

- 🚫 [APHW-0022] **Bigger screenshot previews: three across, filling the page width.**
  Offered 2026-10-19 with three other site ideas; the user picked the
  other three and not this one. Ask before building it.
  User decided 2026-12-27: drop it. The large picture with a scrolling
  row, chosen 2026-10-21, stays.
  **Layman:** Make the screenshot previews on project pages bigger and easier to see.
  Kind: ux.
  Source: site-ideas-offered-2026-10-19.

- ✅ [APHW-0023] **A real logo for Hell's Gate, whose card still shows a plain monogram.**
  Noticed 2026-10-19 on the live home page. The logo would come from the
  hells-gate-recomp project's session; not yet asked for.
  Asked the hells-gate-recomp inbox for a wordmark on 2026-12-18 (user
  agreed); awaiting its reply.
  **Layman:** Give Hell's Gate a proper logo instead of the plain letter H.
  Kind: ux.
  Source: site-ideas-offered-2026-10-19.

- ✅ [APHW-0029] **Keep every stat's history in a local database and chart it on the dashboard.**
  One SQLite file in .stats/, through Node's built-in node:sqlite (no
  new dependency). Imports .stats/history.json, which stays as a backup.
  Records GitHub downloads, stars and traffic; openSUSE MirrorCache
  counts (its server keeps only 30 days); Google Analytics per-day
  figures, re-reading recent days so they match Google. User chose on
  2026-10-21 to save GA figures, reversing the never-snapshotted rule in
  .claude/rules/stats-dashboard.md, and to add charts in this item.
  Spec docs/specs/APHW-0029-stats-history-database.md gated by
  review-contract 2026-10-21: 1 loop (user round budget), 2 lanes, 8
  verified findings, all fixed in 34a804e; none deferred. Status
  accepted (2026-10-21). Loop log:
  docs/reviews/APHW-0029-stats-history-database-loop-log.md.
  Shipped 2026-10-21 in 02d8688: lib/store.mjs (.stats/stats.db), Trends
  tab, history.json imported (217 snapshots, deep-equal), service
  restarted on the new code. Implementation fold-back recorded in the
  spec's loop log (impl row).
  **Layman:** The private dashboard remembers GitHub, openSUSE and Google figures day by day, and shows how they change over time.
  Kind: feature.
  Source: user-request-2026-10-21.

## P03 — Pictures, clicks and the weekly post (target: 2026-10)

**Theme:** show visitors what each app looks like, learn which pages lead to a
download, and make the weekly post's effort and health visible on the dashboard.

- ✅ [APHW-0010] **Count Download clicks as an analytics event, after consent only.**
  `src/assets/analytics.js` reports page views only. Add one event per
  Download-button click, naming the project and the OS. It fires only
  after Accept, through the same collector the CSP already allows. The
  privacy page gains a sentence saying so, and that sentence gains its
  guard in `ANALYTICS_CLAIMS` in the same edit.
  Priority: 2.
  Resolved (2026-09-25): buttons carry data-dl-project and
  data-dl-platform; analytics.js sends download_click only once GA is
  loaded. Checked in headless Chrome: Decline sends nothing, Accept sends
  exactly the project and the platform. The ANALYTICS_CLAIMS guard was
  proved by adding a field, which failed the build. GA had recorded no
  automatic outbound-click events before this.
  **Layman:** Learn which project pages actually lead to a download.
  Kind: feature.
  Source: user-2026-09-25.
  Lanes: analytics.js, privacy page, build.mjs.

- ✅ [APHW-0012] **Describe each published project to search engines.**
  Emit a `SoftwareApplication` JSON-LD block per project page: name,
  description, operating systems, latest version, download URL. JSON-LD is
  data, not script, so the CSP's no-inline-script rule still holds;
  confirm in the browser that nothing is blocked.
  Priority: 3.
  Resolved (2026-09-25): basePage({ jsonLd }) emits the block with
  every "<" escaped; softwareLd() in build.mjs fills it for published
  projects only. Every block parses; headless Chrome reports no CSP
  violation on a project page.
  **Layman:** An invisible label on each project page lets Google show the platforms and version in its results.
  Kind: feature.
  Source: user-2026-09-25.
  Lanes: build.mjs, lib/templates.mjs.

- ✅ [APHW-0013] **Show the weekly post's last run on the dashboard.**
  `scripts/weekly-post.sh` reports failure only as a desktop
  notification. Have it record each run's outcome and failing stage under
  `.stats/`, and show that on the dashboard.
  Priority: 3.
  Resolved (2026-09-25): record() in weekly-post.sh writes
  .stats/weekly-post.json from stop(), skip(), the publish tail and an
  EXIT trap. All four were exercised: dirty tree → stopped, young post →
  skipped, a forced basename failure → "ended unexpectedly (exit 3)",
  dry run → no write. readWeekly()/weeklyLine() in stats.mjs render it;
  checked on a generated dashboard.
  **Layman:** A visible line saying whether Wednesday's post published, failed or was skipped, and why.
  Kind: feature.
  Source: user-2026-09-25.
  Lanes: scripts/weekly-post.sh, stats.mjs.

- ✅ [APHW-0014] **Show blog post readership on the dashboard.**
  Read page views per post path through `lib/ga.mjs`, and show each post's
  views in its first week and in total. A GA failure renders as "could not
  be read", never as zeros.
  Priority: 3.
  Resolved (2026-09-25): collectPostViews() in lib/ga.mjs reads
  daily /blog/ page views plus the first day GA recorded anything;
  blogTable() in stats.mjs joins them to lib/posts.mjs's post list. Totals
  checked against a direct GA query. Separate from collectAnalytics so a
  failure costs only this table.
  **Layman:** Views per weekly post, so you can see whether the posts earn their effort.
  Kind: feature.
  Source: user-2026-09-25.
  Lanes: lib/ga.mjs, stats.mjs.

- ✅ [APHW-0015] **Show Download clicks per project on the dashboard.**
  The repo-traffic referrer data already names the site. Pull that figure
  out per project so it reads directly. A failed fetch is "no data", never
  zero.
  Priority: 4.
  Blocked (2026-09-25): the premise is false. The site ships
  `referrer: no-referrer`, so browsers never tell GitHub a visitor came
  from here; the referrer lists across every repo name Google,
  DuckDuckGo, chatgpt.com and github.com only. Needs a decision: loosen
  the referrer policy, or answer the question from the download_click
  events APHW-0010 added.
  Resolved (2026-09-25): user chose the click counts over loosening
  the referrer policy, which stays no-referrer. collectDownloadClicks()
  in lib/ga.mjs counts download_click events by page path; clicksTable()
  in stats.mjs names the project from /p/<slug>.html. Checked empty,
  filled and failed renders. A per-system split needs the event's
  parameters registered as GA custom dimensions first.
  **Layman:** Per project, how many people your site sent on to GitHub.
  Kind: feature.
  Source: user-2026-09-25.
  Lanes: stats.mjs.

- ✅ [APHW-0016] **Needs attention separates a lost download from a project with no build yet.**
  **Layman:** The stats page now calls a download broken only when a release lost a file an earlier one had, names the fix for every problem, and says how long each has been open.
  Kind: enhancement.
  Source: user-request-2026-09-28.
  Lanes: stats.

- ✅ [APHW-0017] **The build warns when a release loses a download an earlier release had.**
  **Layman:** Before a push, the site check now points out any project whose newest release is missing a download its previous ones had. It warns and does not block.
  Kind: feature.
  Source: user-request-2026-09-28.
  Lanes: build.

- ✅ [APHW-0018] **The stats and weekly-post instructions load only when their files are opened.**
  **Layman:** About 4.5 KB of instructions moved out of the file every session reads, into files Claude Code loads only when working on the dashboard or the weekly post.
  Kind: optimize.
  Source: user-request-2026-09-28 (rule 18a).
  Lanes: docs.

- ✅ [APHW-0019] **LottoTracker and Local Web Server Manager About pages corrected by their own sessions.**
  **Layman:** Both pages now describe what each app does today, including features that had shipped since the pages were written.
  Kind: doc-fix.
  Source: peer-sessions-2026-09-28.
  Lanes: content.

- ✅ [APHW-0020] **The gate declares the checks it could not run when a release fetch fails.**
  With a release fetch failed, `aboutDrift`, `statusDrift` and
  `downloadGap` return null, so a full gate run exits 0 having run none
  of them, and the shared hook records the tree as passed. Once the
  shared hook sets `ANTS_GATE_SKIPPED`, `local-CI.sh` gate mode writes
  those three legs to it on any `release fetch failed` line. Until
  then, conforming means exiting non-zero, which blocks every push on
  one API blip. Waiting on the shared hook patch.
  Priority: 2.
  Resolved (2026-10-01): the premise was narrower than the real gap. A
  failed request returns null from ghJson, so fetchReleases read it as
  "no releases" and printed nothing; the `release fetch failed` line
  fired only on a thrown error. fetchReleases now returns `listFailed`
  and the build warns on it. Proved with GITHUB_TOKEN=bogus: the old
  gate exited 0 with nothing declared; the new one declares 19
  projects with the variable set, exits 1 with it unset, and a normal
  run declares nothing. Site output is unchanged.
  **Layman:** If GitHub cannot be reached during a push, the site check will say which checks it skipped, instead of passing quietly.
  Kind: fix.
  Source: peer-claude-config-2026-10-01 (local-gate.md § 7.1 field pass).
  Lanes: build.

## 0.1.0 — Screenshots from every project

The site deploys on every push and cuts no tagged releases. A version block here
names outstanding work only, by the user's choice (2026-09-28); shipped work
stays in its phase block.

- 📋 [APHW-0011] **Get screenshots from each project's own session.**
  Running sessions are asked to supply screenshots with alt text, in the
  shape `src/assets/img/shots/README.md` sets. This session wires them
  into `src/projects.json`. The dashboard's "no screenshots" line is the
  measure of progress.
  Priority: 2.
  Progress (2026-09-28): asked Pressless (live session) and demoreel
  (mailbox message 116) for 2-4 stills each via
  /mnt/Emulators/aph-handoff/<slug>/. Slipcase waits until the user
  switches the MAME Curator session over to it.
  Progress (2026-09-28): demoreel's three shots are live. Pressless is
  still pending, and Slipcase waits for its session.
  Progress (2026-09-28): Pressless's four shots and Album Builder's
  two 0.9.0 Player shots are live. Still owed: Pressless's restyled
  retakes, and Slipcase once its session exists.
  **Layman:** Most project pages have no pictures; ask each project's Claude session to supply them.
  Kind: feature.
  Source: user-2026-09-25.
  Lanes: projects.json, assets/img/shots.

- 📋 [APHW-0030] **Make the DOOM Ants split-screen trailer and put it on its page.**
  DOOM Ants 0.8.0 shipped the HD art 2026-10-30. Waiting on the DOOM Ants
  session: final footage and per-scene sound in
  /mnt/Games/Trailers/incoming/doom-ants/. Waiting on the user: a ruling
  on the look of the outdoor test clips there. Asked demoreel for a
  split-screen scene 2026-10-30, so the final cut can be made with it. Sample and script:
  /mnt/Games/Trailers/work/doom-ants-trailer/split_sample.py, style B
  (--centre), approved by the user 2026-10-30.
  After the user approves the
  full cut, add the self-hosted page copy.
  2026-11-01: final footage arrived 2026-10-31. Review cut built:
  /mnt/Games/Trailers/doom-ants-trailer.mp4 with its thumbnail and
  youtube.txt; script work/doom-ants-trailer/build_cut.py. Nobody has
  listened to it. Waiting on the user: watch and listen, and rule on the
  outdoor look. After approval, add the self-hosted page copy.
  2026-11-01, user: good first draft, not approved. Keep the 3-way split
  and the sliding pillars. It needs build-up to each comparison rather
  than opening straight on the split. Waiting on the user's script, due
  during the week; rebuild from it. The page copy waits for approval of
  that version.
  2026-11-02: the user sent the script's opening. A test on existing
  footage works: work/doom-ants-trailer/script-test.mp4. Waiting on the
  DOOM Ants session for one long E1M1 run in all five views, and on the
  user for the rest of the script.
  2026-11-02, user: the test of the whole script
  (work/doom-ants-trailer/full-test.mp4, full_test.py) is brilliant, but too
  good for the current graphics. On hold until DOOM Ants has more graphics
  features. The user decides when to resume. No filming until then; the DOOM
  Ants session was told. The script and captions stand, but recheck each
  caption against the game when work resumes. No page copy until then.
  2026-11-02, user: after the comparisons, also show some features, as
  the first cut did. Added to full_test.py: flashlight, ray-traced lighting
  and shadows, switching views from the menu. Still on hold.
  **Layman:** A trailer comparing DOOM Ants' five views side by side, waiting on footage from the DOOM Ants session.
  Kind: marketing.
  Source: user-request-2026-10-30.

- 🚧 [APHW-0031] **Make a What's new video for each project that has changed a lot since its last one.**
  Asked for clips 2026-12-23: finbreak, Games Hub, RetroDB, Groundwork,
  Tinbox, demoreel, MAME Curator, Ants Terminal, Pressless and Slipcase.
  Clips land in /mnt/Games/Trailers/incoming/<slug>-whats-new/. Each video
  goes on its page only after the user approves it.
  Snatch 1.6 is filmed; its plan is in
  /mnt/Games/Trailers/work/snatch-whats-new-1.6/. It plays on the site
  only, never on YouTube, which removed Snatch's last trailer.
  Waiting-on: user (approve the Snatch 1.6 video? Recommended: watch it,
  then put it on the page under the full trailer, 2026-12-23)
  Waiting-on: user (is the Tinbox 2.4 "What's new" video good to
  publish? Recommended: yes; it is
  /mnt/Games/Trailers/tinbox-whats-new-2.4.mp4, 39 seconds, 2026-12-24)
  Waiting-on: user (is the MAME Curator "What's new in 1.5 and 1.6"
  video good to publish? Recommended: yes; it is
  /mnt/Games/Trailers/mame-curator-whats-new-1.6.mp4, 42 seconds,
  2026-12-24)
  User decided 2026-12-24: the MAME Curator, Tinbox and Snatch videos
  are approved; Snatch on the website only. The three Waiting-on lines
  above are answered.
  2026-12-27: demoreel's clips arrived and its video is being rendered in
  /mnt/Games/Trailers/work/demoreel-whats-new-1.1/. Vestige (0.1.77) and
  Ants Terminal (0.7.118) film when their release work allows. New videos
  use classical music, from real recordings (user, 2026-12-27); they are
  in /mnt/Games/Trailers/music/recordings/.
  Waiting-on: user (is the demoreel "What's new" video good to publish?
  Recommended: yes; it is /mnt/Games/Trailers/demoreel-whats-new-1.1.mp4,
  50 seconds, with the real Clair de Lune recording, 2026-12-27)
  User decided 2026-12-27: the demoreel video is approved. The Waiting-on
  above is answered.
  2026-12-29: Vestige's clips arrived and its video is built.
  Waiting-on: user (is the Vestige "What's new" video good to publish?
  Recommended: yes; it is
  /mnt/Games/Trailers/vestige-engine-whats-new-0.1.79.mp4, 34 seconds,
  with Grieg's "In the Hall of the Mountain King", 2026-12-29)
  User decided 2026-12-29: the 34-second Vestige video is not
  approved; it shows too little of what changed. Remake it longer, and say
  how many bugs were fixed, with a pointer to the changelog. The Waiting-on
  above is answered. Clips and a bug count were asked of the vestige
  session (brief: ~/.local/share/claude-handoff/vestige-two-videos-brief-2026-12-29.md).
  User decided 2026-12-30: the Ants Terminal 0.7.118 video is approved
  and is on YouTube (https://youtu.be/dWgv1ZaueYk). It goes on its page
  with two new pictures; both older trailers stay on the page.
  **Layman:** Short videos showing what is new in each app, built from clips each project's session films.
  Kind: marketing.
  Source: user-request-2026-12-23.
  Priority: 2.
  Lanes: projects.json, assets/video.

- 🚧 [APHW-0032] **Fix what the 23 December code and test reviews found.**
  The code review gave 124 findings and the test review 11. Each code
  finding was checked again before any fix; the test findings were
  re-read by the run that reported them.
  Dismissed: local-CI.sh:148 (the push hook uses its own checkout) and
  build.mjs:393 (the trade-off is stated in the comment above it).
  Done and reviewed (2026-12-24): the public site, the weekly post,
  the scripts, the tray icon and the tests.
  Not reviewed yet: the private dashboard fixes (branch
  fix/stats-review), and the last small corrections made after each
  review. The readability review has not started. Both wait until there
  is review allowance again.
  Later on 2026-12-24: the private dashboard fixes were reviewed too, and
  the faults that review found are fixed and merged. Only the readability
  review is left.
  Published 2026-12-24 and checked on the live site. Waiting-on: user
  (run the readability review? Recommended: yes, not urgent, 2026-12-24)
  User decided 2026-12-24: run the readability review after 31 December.
  The Waiting-on above is answered.
  **Layman:** Repair the problems found in a full check of the site, the private dashboard and the weekly post.
  Kind: review-fix.
  Source: review-code-2026-12-23.
  Priority: 1 — two of them are security faults and several break the accessibility rule.
  Lanes: build.mjs, style.css, stats.mjs, serve.mjs, weekly-post.

- ✅ [APHW-0033] **Answer the questions the 23 December code review left for the owner.**
  Waiting-on: user (each answer recommended first, 2026-12-23)
  1. Stop the moving background and title after five seconds?
     Recommended: yes. The web accessibility rule (WCAG 2.2.2) asks for it.
  2. Turn off "Outbound clicks" and "File downloads" under Enhanced
     measurement in Google Analytics? Recommended: yes. If they are on,
     the privacy page's line about download clicks is untrue.
  3. Limit what the weekly post's sessions may read to the project
     folders? Recommended: yes. They may read any file today.
  4. Stop the weekly post when other unpushed commits are waiting?
     Recommended: yes. They would be published with it, unwatched.
  5. Leave unpushed work out of the weekly post? Recommended: yes.
  6. Ask for a checked claim per project section, not only one?
     Recommended: yes.
  7. Give the dashboard's single-key shortcuts an off switch?
     Recommended: yes. Accessibility rule WCAG 2.1.4 asks for one.
  8. Say on the privacy page that a release note may show a picture from
     another website? Recommended: yes. None does today.
  9. Give the dashboard's Find box and "Order by" list stronger edges?
     Recommended: yes. Their edges are faint now (under 2:1).
  User decided 2026-12-24: yes to all nine. The user turns off the two
  Google Analytics settings (2); the rest are to build here. The
  Waiting-on above is answered.
  Built 2026-12-26: 1 and 3 to 9. Number 2, the Google Analytics
  settings, stays with the user.
  **Layman:** Choices about how the site looks and how the weekly post works that only the owner can make.
  Kind: review-fix.
  Source: review-code-2026-12-23.
  Priority: 2.
  Lanes: style.css, weekly-post, stats.mjs, privacy.

- 📋 [APHW-0034] **Add a page for the Sculta fork.**
  The user said yes on 2026-12-27. Asked its session for text, facts and
  pictures (inbox message 3448), into
  ~/.local/share/claude-handoff/sculta-site-page/. Credit wrong-nebula, the
  author, as the RetroArch and Hell's Gate pages credit theirs.
  **Layman:** A page showing the tools we added to Sculta, a small 3D modelling program for AI agents.
  Kind: feature.
  Source: user-request-2026-12-27.
  Priority: 3.
  Lanes: projects.json, about.

- 📋 [APHW-0035] **Make a long video covering everything Vestige does.**
  Asked by the user on 2026-12-29, to be made with the vestige session.
  Planned as a tour in chapters, about 5 to 8 minutes. Clips go to
  /mnt/Games/Trailers/incoming/vestige-engine-tour/. The chapter list is in
  ~/.local/share/claude-handoff/vestige-two-videos-brief-2026-12-29.md.
  It comes after the longer What's new video (APHW-0031), and the user
  approves it before it is published.
  **Layman:** A full tour video of the Vestige engine, showing all its features chapter by chapter.
  Kind: marketing.
  Source: user-request-2026-12-29.
  Priority: 2.
  Lanes: projects.json, assets/video.

## How to add an item

Prefer the MCP verb — it allocates the ID, formats the bullet and writes
it atomically:

```
roadmap_log op:append section:<slug> status:planned
            headline:"…" kind:… source:… layman:"…"
```

By hand:

1. Allocate the next ID:
   ```bash
   echo $(($(cat .roadmap-counter) + 1)) > .roadmap-counter
   printf "APHW-%04d\n" $(cat .roadmap-counter)
   ```
2. Insert it at the **position** it should be tackled, not at the end —
   position is priority.
3. Set the status emoji (📋 Planned, 💭 Considered).
4. Write every field: `Layman:`, `Kind:`, `Source:`, `Priority:`, and
   `Lanes:` where ownership is known.
5. Use a **dated** `Source:` (`user-YYYY-MM-DD`, `in-session-YYYY-MM-DD`,
   `audit-YYYY-MM-DD`, …) — it is the item's created date and survives
   archive rotation.

`.roadmap-counter` is a per-machine cache, not source: it is gitignored,
and its true value is the highest ID across `ROADMAP.md` and
`CHANGELOG.md`.
