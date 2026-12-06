// blogs.js - the /blogs page: list every post, filter by category, search by title.

import { loadPosts, createMeta, postUrl, el } from './posts.js';

const ROOT = '../';

const listEl = document.getElementById('post-list');
const categoriesEl = document.getElementById('category-list');
const searchEl = document.getElementById('search');
const countEl = document.getElementById('result-count');

let posts = [];
let category = new URLSearchParams(location.search).get('category') || 'All';
let query = '';

try {
  posts = await loadPosts(ROOT);
} catch (error) {
  listEl.textContent = 'The posts could not be loaded. Try refreshing the page.';
  console.error(error);
}

// If the URL names a category that does not exist, fall back to All
if (category !== 'All' && !posts.some(p => p.category === category)) category = 'All';

drawCategories();
drawPosts();

searchEl.addEventListener('input', () => {
  query = searchEl.value.trim().toLowerCase();
  drawPosts();
});

function drawCategories() {
  const names = ['All', ...new Set(posts.map(p => p.category))].sort((a, b) =>
    a === 'All' ? -1 : b === 'All' ? 1 : a.localeCompare(b));

  categoriesEl.replaceChildren(...names.map(name => {
    const count = name === 'All' ? posts.length : posts.filter(p => p.category === name).length;
    const button = el('button');
    button.type = 'button';
    button.setAttribute('aria-pressed', String(name === category));
    button.append(el('span', '', name), el('span', 'count', String(count)));

    button.addEventListener('click', () => {
      category = name;
      // Keep the choice in the address so the filter can be bookmarked
      history.replaceState(null, '', name === 'All' ? location.pathname : '?category=' + encodeURIComponent(name));
      drawCategories();
      drawPosts();
    });

    const item = el('li');
    item.append(button);
    return item;
  }));
}

function drawPosts() {
  const shown = posts.filter(p =>
    (category === 'All' || p.category === category) &&
    p.title.toLowerCase().includes(query));

  countEl.textContent = shown.length === 1 ? '1 post' : shown.length + ' posts';

  if (shown.length === 0) {
    const item = el('li', 'empty', 'No posts match. Clear the search or pick another category.');
    listEl.replaceChildren(item);
    return;
  }

  listEl.replaceChildren(...shown.map(post => {
    const row = el('li', 'post-row');
    const title = el('h2');
    const link = el('a', '', post.title);
    link.href = postUrl(ROOT, post.slug);
    title.append(link);
    row.append(createMeta(post), title, el('p', '', post.summary));
    return row;
  }));
}
