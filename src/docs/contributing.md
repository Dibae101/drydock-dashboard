---
title: Work on Drydock
group: Project
order: 2
summary: Get the code, run the tests, and know the few rules that must not be weakened.
---
## Run it

You need Go 1.25 or newer. For the tests of the window you also need Node.js.

```bash
git clone https://github.com/Dibae101/drydock.git
cd drydock
sh scripts/dev.sh
```

The script rebuilds and restarts Drydock when a source file changes.

## Test it

```bash
make test
```

This runs the Go tests and the tests of the window. Tests that need a live model or the network are skipped unless you turn them on.

## Where things are

| Folder | What is in it |
| --- | --- |
| `cmd/drydock` | The engine |
| `cmd/drydock/web` | The window: plain JavaScript and CSS, no build step |
| `desktop` | The Electron shell and the packaging |
| `internal` | Smaller parts of the engine, such as rehearsal and build logs |
| `tests` | Tests of the window |
| `docs` | The user guide, the plan and the release notes |

## Rules that stay

1. Nothing runs on a machine without approval of the exact text and the exact machine.
2. The list of commands that may run without a question is short and strict. Each addition needs tests with attempts to misuse it.
3. No secret value in the chat, in a model's context, in Git or in a log.
4. The engine uses no other Go packages.
5. "Works" is written only after it ran for real. Until then the plan says "Lab" or "Not run".

## Improve this website

The site has its own repository, [drydock-dashboard](https://github.com/Dibae101/drydock-dashboard). The pages are Markdown files in `src/docs`. Build them with `node build.mjs`. There is nothing to install. The version, the downloads and the release list come from GitHub by themselves.
