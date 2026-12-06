// markdown.js - the one and only markdown renderer for this site.
// Blog posts and the Markdown Lab both call renderMarkdown(), so what you
// preview in the lab is exactly what a post will look like.
//
// It relies on the "marked" library (js/vendor/marked.min.js), loaded with a
// normal <script> tag before this file.

const VIDEO_FILE = /\.(mp4|webm|ogv|mov)(\?.*)?$/i;

// Turn markdown text into a DocumentFragment ready to put on the page.
// "root" is the path from the current page back to the site root ("./" or
// "../"). Posts refer to media as "media/images/photo.jpg" and this fixes
// those links up so they work from any page.
export function renderMarkdown(source, root = './') {
  const html = window.marked.parse(source, { gfm: true });

  const template = document.createElement('template');
  template.innerHTML = html;
  const content = template.content;

  fixRelativeUrls(content, root);
  videoLinksToPlayers(content);
  addHeadingIds(content);
  wrapTables(content);

  for (const img of content.querySelectorAll('img')) img.loading = 'lazy';

  return content;
}

// Links that start with a scheme, "//", "/" or "#" are left alone.
// Everything else is treated as relative to the site root.
function fixRelativeUrls(content, root) {
  const alreadyAbsolute = /^([a-z][a-z0-9+.-]*:|\/|#)/i;
  for (const el of content.querySelectorAll('[src], [href], [poster]')) {
    for (const attr of ['src', 'href', 'poster']) {
      const value = el.getAttribute(attr);
      if (value && !alreadyAbsolute.test(value)) el.setAttribute(attr, root + value);
    }
  }
}

// GitHub lets you write ![](clip.mp4) to show a video. Do the same here.
function videoLinksToPlayers(content) {
  for (const img of content.querySelectorAll('img')) {
    const src = img.getAttribute('src');
    if (!VIDEO_FILE.test(src)) continue;

    const video = document.createElement('video');
    video.src = src;
    video.controls = true;
    video.preload = 'metadata';
    video.setAttribute('playsinline', '');
    if (img.alt) video.setAttribute('aria-label', img.alt);
    img.replaceWith(video);
  }
}

// marked no longer adds ids to headings, so we do it for #anchor links.
function addHeadingIds(content) {
  const used = new Set();
  for (const heading of content.querySelectorAll('h1, h2, h3, h4, h5, h6')) {
    let id = heading.textContent.toLowerCase().trim()
      .replace(/[^\w\s-]/g, '').replace(/\s+/g, '-') || 'section';
    while (used.has(id)) id += '-2';
    used.add(id);
    heading.id = id;
  }
}

// Wide tables scroll sideways inside their own box instead of the whole page.
function wrapTables(content) {
  for (const table of content.querySelectorAll('table')) {
    const wrapper = document.createElement('div');
    wrapper.className = 'table-wrap';
    table.replaceWith(wrapper);
    wrapper.appendChild(table);
  }
}
