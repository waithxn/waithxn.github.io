// posts.js - small helpers shared by the homepage and the blogs page.

// Read the list of posts (posts/index.json - see tools/build-index.js).
export async function loadPosts(root) {
  const response = await fetch(root + 'posts/index.json');
  if (!response.ok) throw new Error('Could not load posts/index.json');
  return response.json();
}

// "2026-12-01" -> "December 1, 2026"
// The "T00:00:00" keeps the date in local time so it never slips a day.
export function formatDate(isoDate) {
  return new Date(isoDate + 'T00:00:00').toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric',
  });
}

export function postUrl(root, slug) {
  return root + 'pages/post.html?post=' + encodeURIComponent(slug);
}

// Small helper: make an element with a class and some text.
export function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

// Category and date line used on cards, lists and post pages.
export function createMeta(post) {
  const meta = el('p', 'post-meta');
  meta.append(el('span', 'category', post.category));
  const time = el('time', '', formatDate(post.date));
  time.dateTime = post.date;
  meta.append(time);
  return meta;
}

// A card for the homepage carousel.
export function createCard(post, root) {
  const card = el('article', 'card');

  const title = el('h3');
  const link = el('a', '', post.title);
  link.href = postUrl(root, post.slug);
  title.append(link);

  const more = el('a', 'read-more', 'Read the post');
  more.href = link.href;

  card.append(createMeta(post), title, el('p', '', post.summary), more);
  return card;
}
