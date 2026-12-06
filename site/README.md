# Ian White - personal site

Plain HTML, CSS and JavaScript. No framework. The only build step is one tiny script that makes the post list.

## Folder layout

```
index.html            Homepage
blogs/index.html      /blogs  (all posts, search, categories)
pages/post.html       Shows one post: pages/post.html?post=<file-name>
video-tools/          /video-tools  (hidden, video to GIF)
markdown-lab/         /markdown-lab (hidden, editor + preview)
css/                  style.css (site), markdown.css (post content), tools.css (utility pages)
js/                   One file per page, plus markdown.js (the shared renderer)
js/vendor/            marked (markdown) and gif.js. Third-party, not edited.
posts/                Markdown posts and the generated index.json
media/                images/  videos/  gifs/
tools/build-index.js  Builds posts/index.json
```

Browsers block `fetch` on `file://`, so preview with a local server:

```bash
python3 -m http.server 8000     # then visit http://localhost:8000
```

## Adding a post

1. Create `posts/my-post-name.md`. The file name becomes the address: lowercase letters, numbers, hyphens.
2. Start it with a header:

   ```
   ---
   title: My post title
   date: 2026-12-31
   category: Notes
   summary: One sentence for cards and lists (optional; the first paragraph is used if omitted).
   draft: true
   ---
   ```
   Leave out `draft: true` to publish. Your markdown goes below the header.
3. Run `node tools/build-index.js` to update `posts/index.json`.
4. Commit the post and `index.json` together.

Categories are created by writing a new `category:` value, so keep the spelling consistent.
Files starting with `_` are ignored.

## Adding media

Put files in `media/images`, `media/videos` or `media/gifs`, and refer to them relative to the site root, with no leading `/`:

```markdown
![Alt text](media/images/photo.jpg)
![A loop](media/gifs/demo.gif)
![A clip](media/videos/talk.mp4)
<video src="media/videos/talk.mp4" controls></video>
<iframe src="https://www.youtube.com/embed/VIDEO_ID" allowfullscreen></iframe>
```

The renderer fixes the paths so they work from any page. Resize photos to about 1600px wide and prefer short MP4s over large GIFs.

Raw HTML in posts is not sanitised. That is fine for your own writing, but never paste untrusted markdown into the site.

## Hidden pages

`/video-tools/` and `/markdown-lab/` are not linked anywhere and are marked `noindex`. That keeps them out of search results but does not make them private.

- GIFs are built frame by frame in the browser, so long or wide selections are slow. Short clips at 480px and 10 fps work well.
- "Save trimmed clip" records the selection as it plays, so it takes as long as the clip. It outputs WebM and works in Chrome and Firefox.
- MP4 (H.264) and WebM load in most browsers.
- The Markdown Lab keeps your draft in your browser only.

## Customising

- Name, tagline, footer: edit the HTML files. The header is repeated on each page, so search for `Ian White`.
- Colours and fonts: variables at the top of `css/style.css`.
- Posts in the carousel: `HOW_MANY` in `js/home.js`.

## Deploying to GitHub Pages

1. Create a repository (`username.github.io` for a root address, or any name for `username.github.io/name/`).
2. Push this folder's contents to `main`, with `index.html` at the top level.
3. In Settings, then Pages, choose "Deploy from a branch", branch `main`, folder `/ (root)`, and save.
4. After a minute the site is live. Check `/blogs/`, `/video-tools/` and `/markdown-lab/`.

Notes:
- Links are relative, so it works at the root and in a `/name/` subfolder.
- Keep the empty `.nojekyll` file.
- Addresses end in a slash (`/blogs/`). GitHub redirects `/blogs` to it.
- On a project site, add the repository name to the two links in `404.html`.
- Run `node tools/build-index.js` before committing a new post.
