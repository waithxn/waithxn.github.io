#!/usr/bin/env node
// build-index.js - reads every posts/*.md and writes posts/index.json.
//
// The website loads index.json to show the homepage carousel and the blogs
// page, so run this whenever you add, rename or edit the header of a post:
//
//   node tools/build-index.js
//
// Files starting with "_" and posts with "draft: true" are skipped.

const fs = require('fs');
const path = require('path');

const postsDir = path.join(__dirname, '..', 'posts');

// Same idea as js/frontmatter.js, written for Node
function parseFrontMatter(text) {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return { meta: {}, body: text };
  const meta = {};
  for (const line of match[1].split(/\r?\n/)) {
    const colon = line.indexOf(':');
    if (colon === -1) continue;
    meta[line.slice(0, colon).trim()] = line.slice(colon + 1).trim().replace(/^["']|["']$/g, '');
  }
  return { meta, body: text.slice(match[0].length) };
}

// If a post has no summary, use the start of its first plain paragraph
function makeSummary(body) {
  const paragraph = body.split(/\n\s*\n/).map(p => p.trim())
    .find(p => p && !/^(#|!\[|```|>|[-*+] |\d+\. |\||<)/.test(p)) || '';
  const plain = paragraph
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')   // links -> link text
    .replace(/[*_`]/g, '')
    .replace(/\s+/g, ' ');
  return plain.length > 160 ? plain.slice(0, 157).trimEnd() + '...' : plain;
}

const posts = [];

for (const file of fs.readdirSync(postsDir)) {
  if (!file.endsWith('.md') || file.startsWith('_')) continue;

  const { meta, body } = parseFrontMatter(fs.readFileSync(path.join(postsDir, file), 'utf8'));
  if (meta.draft === 'true') continue;

  if (!meta.title || !/^\d{4}-\d{2}-\d{2}$/.test(meta.date || '')) {
    console.warn(`Skipping ${file}: needs a "title" and a "date" like 2026-12-31`);
    continue;
  }

  posts.push({
    slug: file.replace(/\.md$/, ''),
    title: meta.title,
    date: meta.date,
    category: meta.category || 'Uncategorized',
    summary: meta.summary || makeSummary(body),
  });
}

// Newest first
posts.sort((a, b) => b.date.localeCompare(a.date));

fs.writeFileSync(path.join(postsDir, 'index.json'), JSON.stringify(posts, null, 2) + '\n');
console.log(`Wrote posts/index.json with ${posts.length} post(s).`);
