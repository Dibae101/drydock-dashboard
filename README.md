<img src="assets/drydock.svg" width="52" height="52" alt="Drydock logo">

# drydock-dashboard

The website and documentation of [Drydock](https://github.com/Dibae101/drydock), a desktop app that deploys to your own server or cloud from a chat.

![Drydock asks for approval of a script and marks its risky lines](assets/shots/approve-light.webp)

## Look at it

Open `index.html` in a browser. The pages are plain HTML and need no server.

## Change it

You need Node.js. There is nothing to install.

```sh
node build.mjs
```

| Path | What it is |
| --- | --- |
| `src/home.html` | The home page |
| `src/map.html` | The architecture drawing |
| `src/docs/*.md` | One file for each documentation page |
| `assets/site.css`, `assets/site.js` | Look and behavior |
| `assets/shots` | Pictures of the app |
| `index.html`, `404.html`, `docs/`, `assets/search.js` | Made by `build.mjs`. Do not edit them by hand. |

Each documentation page starts with its title, group, order and summary. `[[works]]`, `[[lab]]` and `[[next]]` become the marks for "Works today", "In development" and "Planned". Use "Works today" only for things that ran for real.

## Put it online

The site works from any folder, also on GitHub Pages: **Settings**, then **Pages**, then **Deploy from a branch**, `main` and `/ (root)`. The page for wrong addresses, `404.html`, expects the address to end in `/drydock-dashboard/`.

## About the pictures

They show the real app during its tests on 26 and 27 December 2026. The server in the approval picture and the project "Orders API" are samples. The address `203.0.113.10` is reserved for examples.

## Credits

- Fonts: Archivo and JetBrains Mono, under the SIL Open Font License. See `assets/fonts/LICENSE.txt`.
- Product logos: [Devicon](https://github.com/devicons/devicon), under the MIT license. See `assets/marks/LICENSE.txt`. Each logo belongs to its owner.
