---
title: Everything this blog can render
date: 2026-12-03
category: Site
summary: A test page that uses every markdown feature the site supports. Useful as a copy-and-paste reference.
---

This post exists to check that the renderer works, and to remind me of the syntax.

## Text

Plain text, **bold**, *italic*, ~~strikethrough~~, `inline code`, and a
[link to the blog list](blogs/). Press <kbd>Ctrl</kbd> + <kbd>S</kbd> to save.

> A blockquote. Good for quotes, or for notes to your future self.

---

## Lists

1. First
2. Second
   - A nested bullet
   - Another one
3. Third

Task list:

- [x] Write the site
- [x] Add a dark theme
- [ ] Write more posts

## Table

| Folder          | What goes in it              |
| --------------- | ---------------------------- |
| `posts/`        | Markdown files, one per post |
| `media/images/` | Pictures                     |
| `media/videos/` | Video files                  |
| `media/gifs/`   | GIFs                         |

## Code

```js
// A fenced code block
function greet(name) {
  return `Hello, ${name}`;
}
```

## Images and GIFs

Paths start at the site root, so an image in `media/images` is written like this:

![Hills under a pale sky](media/images/sample-landscape.svg)

A GIF is just an image:

![A looping test pattern](media/gifs/sample-loop.gif)

## Video

A local video can use image syntax, the same way GitHub does:

![A short test clip](media/videos/sample-clip.mp4)

Or plain HTML, if you want control over the attributes:

```html
<video src="media/videos/sample-clip.mp4" controls></video>
```

YouTube and other embeds are pasted in as an `iframe`, and scale to the width of the page:

```html
<iframe src="https://www.youtube.com/embed/VIDEO_ID" allowfullscreen></iframe>
```

<details>
<summary>A collapsible section</summary>

Hidden until you open it.

</details>
