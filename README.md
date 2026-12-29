<img src="assets/drydock.svg" width="52" height="52" alt="Drydock logo">

# drydock-dashboard

The website and documentation of [Drydock](https://godrydock.com), a desktop app that deploys to your own server or cloud from a chat.

![Drydock asks for approval of a script and marks its risky lines](assets/shots/approve-light.webp)

Visit [GoDrydock](https://godrydock.com) or [watch the product walkthrough](https://godrydock.com/assets/walkthrough.mp4).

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

In the Cloudflare dashboard open **Workers & Pages** and select **drydock-dashboard → Settings → Builds**. Connect `Dibae101/drydock-dashboard` on branch `main` with automatic production builds enabled. Set the build command to `node build.mjs` and the deploy command to `npx wrangler deploy`. Keep the root at the repository root.

If Cloudflare reports a disconnected Git account, use **Manage** to grant the Cloudflare Workers & Pages GitHub app access to `Dibae101/drydock-dashboard`. Reconnect that repository on the existing Worker if the warning persists. Keep both custom domains. On the next push, match the commit under **Deployments** to the new `main` commit. See [Workers Builds Git integration](https://developers.cloudflare.com/workers/ci-cd/builds/git-integration/).

Cloudflare Workers Builds publishes each push to `main`. The Worker serves the static site and streams verified public release assets under `/downloads/`. A static-only server can preview the pages, but the download handler needs Workers. Use `npx wrangler dev` to exercise it locally.

## New versions of Drydock

1. The private desktop workflow builds Windows x64, Mac Apple silicon and Mac Intel installers. Its **Publish Drydock installers** workflow selects the newest complete published `desktop-vX.Y.Z`, including previews. It verifies each SHA-256 hash and creates a draft release in this dashboard repository. The draft becomes public after GitHub's asset digests match. Only the three installers and a filtered checksum file are uploaded.
2. Store `DASHBOARD_RELEASE_TOKEN` in the **private desktop repository's Actions secrets**. Use a fine-grained token limited to this dashboard repository with Contents read and write. Renew it before expiration. The dashboard and the Worker need no credentials for the private repository.
3. A published mirror release starts **Show the newest Drydock** here. The workflow also checks twice an hour and supports manual runs. It verifies public asset metadata and checksums, then builds, checks and commits `src/releases.json` on main. This triggers the existing Cloudflare build. A version without mirrored assets remains in history without download links. Add public notes to the dashboard separately. Private release bodies stay private.
4. After deployment, check the live endpoints with `node check.mjs --live`. To test the public mirror before deployment, use `node check.mjs --online`. Run `node --test tests/*.test.mjs` to exercise the update and download logic offline.

Stable URLs for sharing always select the latest verified release, including previews.

| File | URL |
| --- | --- |
| Windows x64 | https://downloads.godrydock.com/latest/windows |
| Mac Apple silicon | https://downloads.godrydock.com/latest/mac |
| Mac Intel | https://downloads.godrydock.com/latest/intel |
| SHA-256 checksums | https://downloads.godrydock.com/latest/sums |
| Release metadata | https://downloads.godrydock.com/latest.json |

Connect both `godrydock.com` and `downloads.godrydock.com` under **Settings → Domains & Routes → Add → Custom Domain**. The same Worker supports `https://godrydock.com/downloads/latest/windows` and the other paths under `/downloads` on the main site. Cloudflare provisions the DNS records. No storage bucket or second Worker is required.

The site links to versioned paths to keep installers and hashes together. The Worker follows GitHub redirects internally, forwards range requests and never passes browser credentials upstream. Installer names and hashes are restricted to the checked-in list. Keep the download contract in `installers.mjs` aligned with `scripts/installers.mjs` in the desktop repo.

If publishing fails, fix the reported error and rerun the private job. It can finish an incomplete draft. If a file needs changing, publish a new version. To withdraw a public build, remove the dashboard release and run **Show the newest Drydock**. Removing only the private release does not revoke the public copy. A release that remains eligible in the private repository can be mirrored again.

## About the pictures

They show the real app during its tests on 26 and 27 December 2026, versions 0.2.0 and 0.3.0. The server in the approval picture and the project "Orders API" are samples. The address `203.0.113.10` is reserved for examples.

## Deployment guide

The three-minute [walkthrough](assets/walkthrough.mp4) follows Portside through an SSH deployment to a disposable Linux server and an AWS CloudFormation deployment in us-east-1. The private GitHub chapter demonstrates the access dialog with an example URL. The video includes generated narration and original background music. The [English captions](assets/walkthrough.vtt) also supply the transcript. Keep the chapter times in `build.mjs` aligned with the video.

The [Linux ZIP](assets/portside.zip) contains the HTML and CSS. The [AWS ZIP](assets/portside-aws.zip) adds a template with a self-contained copy of the timetable served by API Gateway. Editing the HTML alone won't update the embedded response. Deploying creates a public endpoint and may incur charges. Remove the demo stack after testing and check for leftover packages in Drydock's regional artifact bucket. Keep shared resources that other projects use.

## Credits

- Fonts: Archivo and JetBrains Mono, under the SIL Open Font License. See `assets/fonts/LICENSE.txt`.
- Product logos: [Devicon](https://github.com/devicons/devicon), under the MIT license. See `assets/marks/LICENSE.txt`. Each logo belongs to its owner.
