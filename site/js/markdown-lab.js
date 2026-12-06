// markdown-lab.js - live markdown editor. The preview uses renderMarkdown(),
// the same function the blog uses, so the result matches a published post.

import { parseFrontMatter } from './frontmatter.js';
import { renderMarkdown } from './markdown.js';

const ROOT = '../';
const STORAGE_KEY = 'markdown-lab-draft';

const SAMPLE = `# Markdown lab

Write on the left, see the result on the right.

| Feature | Works |
| ------- | ----- |
| Tables  | yes   |
| Images  | yes   |

- [x] Task lists
- [ ] Unfinished things

\`\`\`js
console.log('code blocks too');
\`\`\`

Images from the site use paths like ![Sample](media/images/sample-landscape.svg)
`;

const editor = document.getElementById('editor');
const preview = document.getElementById('preview');

// Restore the last draft, if there is one
try { editor.value = localStorage.getItem(STORAGE_KEY) || SAMPLE; }
catch (e) { editor.value = SAMPLE; }

let timer;
editor.addEventListener('input', () => {
  // Wait a moment after typing stops, so long documents stay snappy
  clearTimeout(timer);
  timer = setTimeout(update, 120);
});

function update() {
  // If a post header is pasted in, drop it just like the blog does
  const { body } = parseFrontMatter(editor.value);
  preview.replaceChildren(renderMarkdown(body, ROOT));
  try { localStorage.setItem(STORAGE_KEY, editor.value); } catch (e) {}
}

document.getElementById('download').addEventListener('click', () => {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([editor.value], { type: 'text/markdown' }));
  link.download = 'draft.md';
  link.click();
  URL.revokeObjectURL(link.href);
});

document.getElementById('reset').addEventListener('click', () => {
  if (!confirm('Replace the editor contents with the sample text?')) return;
  editor.value = SAMPLE;
  update();
});

update();
