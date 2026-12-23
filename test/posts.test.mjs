// The home page's extract from the newest post: whole blocks, cut between two of them.

import { test } from "node:test";
import assert from "node:assert/strict";

import { excerpt } from "../lib/posts.mjs";

const P = (n) => `<p>${"x".repeat(n)}</p>`;

test("an extract keeps headings and lists, not only paragraphs", () => {
  const html = `${P(10)}\n<h2>Update now</h2>\n<ul><li><p>one</p></li><li>two</li></ul>\n${P(900)}\n${P(10)}`;
  const out = excerpt(html, 100);
  assert.match(out.html, /<h2>Update now<\/h2>\n<ul><li><p>one<\/p><\/li><li>two<\/li><\/ul>/);
  assert.equal(out.truncated, true);
});

test("an extract never ends on a heading", () => {
  const out = excerpt(`${P(90)}\n<h2>${"h".repeat(20)}</h2>\n${P(50)}`, 100);
  assert.doesNotMatch(out.html, /<h2>/);
  assert.equal(out.truncated, true);
});

test("a very long list is left out, so it never pushes the projects off the page", () => {
  const out = excerpt(`${P(50)}\n<ul>${"<li>item text</li>".repeat(200)}</ul>\n${P(10)}`, 100);
  assert.equal(out.html, P(50));
  assert.equal(out.truncated, true);
});

test("a short post is shown whole", () => {
  const html = `${P(10)}\n<ul><li>a</li></ul>\n`;
  const out = excerpt(html, 700);
  assert.equal(out.html.trim(), html.trim());
  assert.equal(out.truncated, false);
});
