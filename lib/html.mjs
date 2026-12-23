// Small helpers for HTML the build has already rendered and sanitised. No data access.

export const textLength = (html) => html.replace(/<[^>]+>/g, "").length;

// Cut rendered HTML into its top-level blocks (<p>, <ul>, <h2>, <table>, …), so a
// split can only ever land BETWEEN two of them. Splitting anywhere else — at the first
// </p> found by a regex, say — lands inside a list or a blockquote and leaves both
// halves with unbalanced tags. Depth tracking is what keeps a nested </p> from counting.
export function topLevelBlocks(html) {
  const VOID = new Set(["area", "base", "br", "col", "hr", "img", "input", "link", "meta", "source", "wbr"]);
  const tagRe = /<(\/?)([a-z][a-z0-9]*)\b[^>]*?(\/?)>/gi;
  const blocks = [];
  let depth = 0;
  let start = 0;
  let m;
  while ((m = tagRe.exec(html))) {
    const [full, closing, name, selfClosing] = m;
    if (selfClosing || VOID.has(name.toLowerCase())) continue;
    if (!closing) {
      depth++;
      continue;
    }
    depth--;
    if (depth <= 0) {
      depth = 0; // malformed input can't drive the counter negative
      const end = m.index + full.length;
      blocks.push(html.slice(start, end));
      start = end;
    }
  }
  if (html.slice(start).trim()) blocks.push(html.slice(start));
  return blocks;
}
