// post.js - loads one markdown post (pages/post.html?post=some-slug) and shows it.

import { parseFrontMatter } from './frontmatter.js';
import { renderMarkdown } from './markdown.js';
import { createMeta, el } from './posts.js';

const ROOT = '../';

const headerEl = document.getElementById('post-header');
const bodyEl = document.getElementById('post-body');

const slug = new URLSearchParams(location.search).get('post') || '';

// Only allow plain file names, so nobody can point this at other paths
if (!/^[\w-]+$/.test(slug)) {
  showError('No post was specified.');
} else {
  try {
    const response = await fetch(ROOT + 'posts/' + slug + '.md');
    if (!response.ok) throw new Error('Post not found');
    const { meta, body } = parseFrontMatter(await response.text());
    showPost(meta, body);
  } catch (error) {
    showError('That post could not be found.');
  }
}

function showPost(meta, body) {
  const title = meta.title || slug;
  document.title = title + ' - Ian White';

  const heading = el('h1', '', title);
  headerEl.replaceChildren(...(meta.date && meta.category ? [createMeta(meta), heading] : [heading]));
  bodyEl.replaceChildren(renderMarkdown(body, ROOT));
}

function showError(message) {
  headerEl.replaceChildren(el('h1', '', 'Post not found'));
  bodyEl.replaceChildren(el('p', '', message));
}
