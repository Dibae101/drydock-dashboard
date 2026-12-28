<img src="assets/drydock.svg" width="52" height="52" alt="Drydock logo">

# drydock-dashboard

The website and documentation of [Drydock](https://github.com/Dibae101/drydock), a desktop app that deploys to your own server or cloud from a chat.

![Drydock asks for approval of a script and marks its risky lines](assets/shots/approve-light.webp)

The site is at **https://drydock-dashboard.getdrydock.workers.dev**.

## Look at it

You need Node.js. There is nothing to install.

```sh
node build.mjs
```

Then open `dist/index.html` in a browser.

## Change it

| Path | What it is |
| --- | --- |
| `src/home.html` | The home page |
| `src/map.html` | The architecture drawing |
| `src/docs/*.md` | One file for each documentation page |
| `src/releases.json` | Versions, dates, sizes and notes. `update.mjs` writes it, so do not edit it by hand |
| `assets/` | Look, behavior, fonts and pictures |
| `dist/` | The finished site. Git ignores it |

Each documentation page starts with its title, group, order and summary. `[[works]]`, `[[lab]]` and `[[next]]` become the marks for "Works today", "In development" and "Planned". Use "Works today" only for things that ran for real. `{{version}}` and `{{date}}` become those of the newest release.

`node check.mjs` looks for broken links in the finished site. The live site names the commit it was built from in `/version.txt`.

## Publish it with Cloudflare

In the Cloudflare dashboard open **Workers & Pages**, then **Create application**, and import this repository. Keep the name `drydock-dashboard` and the deploy command `npx wrangler deploy`, and leave the build command empty. `wrangler.jsonc` tells Cloudflare the rest.

From then on, Cloudflare publishes each push to `main`.

Cloudflare Pages works too. It ignores `wrangler.jsonc`, so enter the build command `node build.mjs` and the output directory `dist` there.

## New versions of Drydock

The workflow **Show the newest Drydock** looks at the [releases of Drydock](https://github.com/Dibae101/drydock/releases) twice an hour. When something changed, it updates `src/releases.json` on `main`, and Cloudflare publishes the site again. This changes the version, date, sizes, download links, checksum commands and the release list.

- It waits until a release has all three installers and `SHA256SUMS.txt`.
- It checks that the downloads exist before it saves anything.
- When a release is no longer marked as a preview on GitHub, the warning about previews disappears.
- To run it at once: **Actions**, then **Show the newest Drydock**, then **Run workflow**.

GitHub turns off timed workflows after 60 days without any change in a public repository. A button on the **Actions** page turns them on again.

The roadmap, the tested stacks and the pictures stay as they are. A person changes those.

## About the pictures

They show the real app during its tests on 26 and 27 December 2026, versions 0.2.0 and 0.3.0. The server in the approval picture and the project "Orders API" are samples. The address `203.0.113.10` is reserved for examples.

## Credits

- Fonts: Archivo and JetBrains Mono, under the SIL Open Font License. See `assets/fonts/LICENSE.txt`.
- Product logos: [Devicon](https://github.com/devicons/devicon), under the MIT license. See `assets/marks/LICENSE.txt`. Each logo belongs to its owner.
