---
title: Contribute to the website
group: Project
order: 2
summary: Preview the documentation, check links and suggest changes.
---
The desktop source is private. The website and documentation are available in [drydock-dashboard](https://github.com/Dibae101/drydock-dashboard).

## Preview a change

Edit a page in `src/docs` or the homepage in `src/home.html`. With Node.js installed, run these commands from the project folder.

```bash
node build.mjs
node check.mjs
```

Open `dist/index.html` in a browser. Include the page and steps to reproduce an issue in your pull request. Avoid including server addresses, credentials or private logs.
