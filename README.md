# Ants Projects Hub

This is the source of **[antsprojectshub.co.za](https://antsprojectshub.co.za)**, the website
for Anthony Schemel's free, open-source apps and games. Each project has a page saying what it
does, with pictures, downloads and a history of changes. There is also a weekly blog.

**Looking for an app?** You don't need anything here: visit
[the website](https://antsprojectshub.co.za) and pick one.

**Found a mistake on the site?**
[Open an issue](https://github.com/milnet01/antsprojectshub/issues). For a problem with one of
the apps, use that app's own issue tracker, linked from its page.

The rest of this page is for anyone changing the site.

## How it works

A small program reads the project list and the written pages, adds the latest releases from
GitHub, and turns them into finished web pages. GitHub hosts those pages for free (GitHub
Pages).

- **`src/projects.json`** — the project list: status, platforms, repo, screenshots.
- **`src/about/<slug>.md`** — the hand-written About section for one project. Every
  project needs one; the build fails and names the slug if it is missing. See
  [`src/about/README.md`](src/about/README.md) for what goes in one. A *slug* is the
  project's short name in its web address, such as `perch`.
- **`src/posts/`** — the blog posts.
- **`build.mjs`** — the program: it writes the finished pages into `dist/`.
- **`.github/workflows/deploy.yml`** — builds and publishes the site after a push to `main`,
  and once a day so new releases show up. A push that changes only documents, such as this
  file, publishes nothing.

You never have to publish by hand — pushing is enough.

The site is meant to be a one-stop shop: what a visitor *reads* is here. Only what GitHub
alone can serve still links there: the download files, the issue tracker, the source code (and
an unreleased project's development page), credit to a fork's upstream, and my profile in the
footer.

## Common edits

| I want to… | Do this |
|---|---|
| Add a project | Add one entry to `projects` in `src/projects.json`, **and** write `src/about/<slug>.md` |
| Reword a project's About | Edit `src/about/<slug>.md` |
| Publish a "coming soon" project | Set its `repo` and change `status` from `"soon"` |
| Add a support link | Fill in a `url` in the `support` array |
| Re-skin the site | Edit the `:root` tokens at the top of `src/assets/style.css` |
| Change or switch off Google Analytics | Edit `analytics.measurementId` in `src/projects.json` — one field, every page follows. Leave it blank and the tag, the cookie bar and the third-party request all disappear |
| Stop the private dashboard reading Analytics | Blank `analytics.propertyId` in `src/projects.json`. Separate from the field above: that one stops *collecting*, this one stops *reading back* |

`status` is one of `live` · `beta` · `wip` · `soon`. `platforms` is any of
`win` · `mac` · `linux` · `web`.

Analytics (counting visitors) is **opt-in**: nothing is loaded, and no cookie is set,
until a visitor presses Accept on the bar. Declining is remembered, and a "Cookie settings" link in
the footer brings the bar back. What visitors are told is on
[`/privacy/`](https://antsprojectshub.co.za/privacy/), written by `privacyPage()` in
`build.mjs` — and the build fails if that page and `src/assets/analytics.js` ever stop
agreeing.

## Build locally (optional)

You need [Node.js](https://nodejs.org) 22.13 or newer.

```bash
npm ci                  # install what the build needs
node build.mjs          # write the site to dist/
npx serve dist          # look at it on http://localhost:3000
```

The build uses your GitHub command-line login (`gh auth login`) if you have one, or a
`GITHUB_TOKEN`. With neither, GitHub may limit how much it can fetch.

`./local-CI.sh` runs every check the site must pass before a push, and `npm test` runs the
tests for the stats dashboard, the weekly post's scripts and some of the build.

Visitors get plain web pages with a few small scripts written for this site. The two libraries
the build uses, `marked` and `sanitize-html`, are never sent to them.

## The weekly blog post

A timer on the owner's computer writes, checks and publishes a post each Wednesday from that
week's work. [`scripts/weekly-post.sh`](scripts/weekly-post.sh) runs it.

## Private stats dashboard

A page only the owner sees, on their own computer, with visitors, downloads and problems to
fix. It is never published. Setting it up, the tray icon, the GitHub login it needs and what
the numbers mean are in [`docs/stats-dashboard.md`](docs/stats-dashboard.md).

## Licence

The code is free to use under the [MIT License](LICENSE). The writing, pictures, logos and
videos are not part of that: they stay Anthony Schemel's, or their owners' where they show
someone else's work.

## More

- [`CHANGELOG.md`](CHANGELOG.md) — what changed on the site
- [`ROADMAP.md`](ROADMAP.md) — what is planned
- [`docs/DEPENDENCY_POLICY.md`](docs/DEPENDENCY_POLICY.md) — how the build's libraries are kept current
