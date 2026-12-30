#!/usr/bin/env node
// Draw the picture that goes with a weekly post when the owner copies it to Patreon and
// PayBru: the post's title, its date, and how many releases the week had.
//
// Usage: node scripts/post-thumbnail.mjs <post.md> <digest.md>
//
// Prints the path of the PNG. scripts/weekly-post.sh runs it once the post is published. The
// picture is not part of the site, so it goes to THUMBNAIL_DIR, outside this repository.
// 1920x1080 because Patreon's help pages ask for it; PayBru names no size.

import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";

const OUT = process.env.THUMBNAIL_DIR || "/mnt/Games/Trailers/posts";
const [postFile, digestFile] = process.argv.slice(2);
if (!postFile || !digestFile) {
  console.error("Usage: node scripts/post-thumbnail.mjs <post.md> <digest.md>");
  process.exit(2);
}

const header = /^---\n([\s\S]*?)\n---/.exec(readFileSync(postFile, "utf8"))?.[1] ?? "";
const title = /^title: *(.+)$/m.exec(header)?.[1].trim();
const date = /^\d{4}-\d{2}-\d{2}/.exec(basename(postFile))?.[0];
if (!title || !date) {
  console.error(`post-thumbnail: ${postFile} has no title, or no date in its name`);
  process.exit(1);
}
// week-digest.mjs writes this line above any text taken from a repository, so the first match
// is its own. Only that one is read: where it says the count is unknown, no number is drawn,
// whatever a changelog further down may hold.
const line = /^- Stable releases in the window: (.*)$/m.exec(readFileSync(digestFile, "utf8"))?.[1];
const counted = /^(\d+) from (\d+) projects?$/.exec(line ?? "");
const [releases, projects] = counted ? counted.slice(1).map(Number) : [0, 0];

const xml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const many = (n, word) => (n === 1 ? word : `${word}s`);

// Nothing here can measure text, so a letter's width in Roboto Black is estimated by kind,
// erring wide. A line then ends early rather than running off the picture.
const width = (s) => [...s].reduce((w, c) =>
  w + (/[iljI.,:;'’!|]/.test(c) ? 0.33 : /[mwMW—%]/.test(c) ? 0.92 : /[A-Z]/.test(c) ? 0.7
    : /[ ftr()-]/.test(c) ? 0.4 : 0.6), 0);
function wrap(text, max) {
  const lines = [""];
  for (const word of text.split(/\s+/)) {
    const longer = `${lines.at(-1)} ${word}`.trim();
    if (lines.at(-1) && width(longer) > max) lines.push(word);
    else lines[lines.length - 1] = longer;
  }
  return lines;
}

// The largest size at which the title fits its box.
const LINE = 1.12;
const box = { width: releases ? 1060 : 1740, height: 700 };
let size = 160;
let lines;
do {
  size -= 4;
  lines = wrap(title, box.width / size);
} while (size > 56 && (lines.length * size * LINE > box.height ||
  lines.some((l) => width(l) * size > box.width)));

const when = new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB",
  { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const glow = (id, colour) => `<radialGradient id="${id}"><stop offset="0" stop-color="${colour}" stop-opacity=".6"/><stop offset="1" stop-color="${colour}" stop-opacity="0"/></radialGradient>`;
// The site's own colours, from :root in src/assets/style.css.
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080" font-family="Roboto, sans-serif">
<defs>${glow("teal", "#0f766e")}${glow("violet", "#6d28d9")}${glow("rose", "#9f1239")}</defs>
<rect width="1920" height="1080" fill="#08080c"/>
<circle cx="150" cy="80" r="760" fill="url(#teal)"/><circle cx="1650" cy="260" r="820" fill="url(#violet)"/><circle cx="1250" cy="1080" r="620" fill="url(#rose)"/>
<text x="90" y="130" font-weight="500" font-size="50" fill="#fbbf24">This week · ${when}</text>
<g font-weight="900" font-size="${size}" fill="#eef0f6">
${lines.map((l, i) => `<text x="90" y="${Math.round(190 + size * (0.85 + i * LINE))}">${xml(l)}</text>`).join("\n")}
</g>
<text x="90" y="1000" font-weight="500" font-size="50" fill="#eef0f6">antsprojectshub.co.za</text>
${releases ? `<g text-anchor="middle"><rect x="1240" y="250" width="590" height="580" rx="36" fill="#1b1a29" stroke="#c4b5fd" stroke-width="5"/>
<text x="1535" y="530" font-weight="900" font-size="280" fill="#5eead4">${releases}</text>
<text x="1535" y="640" font-weight="700" font-size="84" fill="#eef0f6">${many(releases, "release")}</text>
<text x="1535" y="740" font-weight="500" font-size="54" fill="#c4c6d4">from ${projects} ${many(projects, "project")}</text></g>` : ""}
</svg>`;

mkdirSync(OUT, { recursive: true });
const png = join(OUT, `${date}-thumbnail.png`);
execFileSync("rsvg-convert", ["-o", png], { input: svg });
console.log(png);
