// frontmatter.js - split a post into its header fields and its body.
//
// A post starts with a block like this:
//
//   ---
//   title: My post
//   date: 2026-12-01
//   category: Notes
//   summary: One sentence shown on cards and in lists.
//   ---
//
// Only simple "key: value" lines are supported, which is all the site needs.
// tools/build-index.js has its own copy of this logic for Node.

export function parseFrontMatter(text) {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return { meta: {}, body: text };

  const meta = {};
  for (const line of match[1].split(/\r?\n/)) {
    const colon = line.indexOf(':');
    if (colon === -1) continue;
    const key = line.slice(0, colon).trim();
    const value = line.slice(colon + 1).trim().replace(/^["']|["']$/g, '');
    meta[key] = value;
  }
  return { meta, body: text.slice(match[0].length) };
}
