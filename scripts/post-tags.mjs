#!/usr/bin/env node
// Write the tags for the copies of a weekly post on Patreon and PayBru: a few standing ones,
// then the projects the post lists first. Few enough to type in by hand.
//
// Usage: node scripts/post-tags.mjs <post.md>
//
// Prints the path of the text file. scripts/weekly-post.sh runs it once the post is published.
// The file goes beside the thumbnail, in THUMBNAIL_DIR, outside this repository.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";

const OUT = process.env.THUMBNAIL_DIR || "/mnt/Games/Trailers/posts";
// The same words every week: a tag's page lists every post that carries it.
const STANDING = ["open source", "free software", "Linux", "indie developer", "devlog"];
const MOST_PROJECTS = 5;

const [postFile] = process.argv.slice(2);
if (!postFile) {
  console.error("Usage: node scripts/post-tags.mjs <post.md>");
  process.exit(2);
}

const header = /^---\n([\s\S]*?)\n---/.exec(readFileSync(postFile, "utf8"))?.[1] ?? "";
const slugs = (/^projects: *(.+)$/m.exec(header)?.[1] ?? "").split(",").map((s) => s.trim());
const { projects } = JSON.parse(readFileSync(new URL("../src/projects.json", import.meta.url), "utf8"));
const nameOf = new Map(projects.map((p) => [p.slug, p.name]));
const names = [...new Set(slugs)].filter((s) => nameOf.has(s)).slice(0, MOST_PROJECTS).map((s) => nameOf.get(s));
const date = /^\d{4}-\d{2}-\d{2}/.exec(basename(postFile))?.[0];
if (!date || !names.length) {
  console.error(`post-tags: ${postFile} names no project of this site, or has no date in its name`);
  process.exit(1);
}

mkdirSync(OUT, { recursive: true });
const file = join(OUT, `${date}-tags.txt`);
writeFileSync(file, `${[...STANDING, ...names].join(", ")}\n`);
console.log(file);
