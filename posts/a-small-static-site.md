---
title: Building a small static site
date: 2026-11-02
category: Projects
summary: How this site is put together, and the handful of decisions that keep it easy to maintain.
---

The site is a few HTML pages, three stylesheets, and some JavaScript modules.
Posts are markdown files, and one small script builds a list of them.

## The decisions

| Decision                | Reason                               |
| ----------------------- | ------------------------------------ |
| No framework            | Nothing to upgrade or migrate        |
| One markdown renderer   | Posts and the preview always match   |
| System fonts            | Fast, and no layout shift            |
| Plain `index.json` list | Easy to read, easy to fix by hand    |

## The only build step

```bash
node tools/build-index.js
```

That reads each post's header and writes `posts/index.json`. Commit the result
along with the new post, and the site is up to date.
