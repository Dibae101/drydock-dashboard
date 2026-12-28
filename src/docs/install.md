---
title: Install Drydock
nav: Install
group: Start here
order: 2
summary: Download the app for Mac or Windows, or run it from source with Go.
---
## Mac and Windows

The newest version is {{version}} from {{date}}. Get the file for your computer from [GitHub]({{repo}}/releases/tag/desktop-v{{version}}).

| Computer | File |
| --- | --- |
| Mac with an Apple chip | `Drydock-mac-arm64-{{version}}.dmg` |
| Mac with an Intel chip | `Drydock-mac-x64-{{version}}.dmg` |
| Windows, 64-bit | `Drydock-win-x64-{{version}}.exe` |

The installers are not signed yet, so your system may warn you when you open the app for the first time. Compare the file with `SHA256SUMS.txt` on the same page before you install it.

On a Mac:

```bash
shasum -a 256 ~/Downloads/Drydock-mac-arm64-{{version}}.dmg
```

On Windows, in PowerShell:

```powershell
Get-FileHash "$HOME\Downloads\Drydock-win-x64-{{version}}.exe"
```

> On Windows the app has passed its automatic tests and its start check. It has not been used there for real work yet.

## From source

You need Go 1.25 or newer. The engine uses no other Go packages.

```bash
git clone https://github.com/Dibae101/drydock.git
cd drydock
go run ./cmd/drydock serve
```

Then open `http://127.0.0.1:8765`. This version runs in your browser and keeps its own data, apart from the desktop app.

To start the desktop app from source, build the engine first. You need Node.js as well.

```bash
make desktop-local
cd desktop
npm install
npm start
```

## Connect a model

A model explains errors and writes scripts. You can deploy without one, but then you get no explanations and no suggested fixes.

1. Open **Models** in the left bar.
2. Choose OpenAI, Anthropic, OpenRouter or any address that speaks the OpenAI API.
3. Enter your key and choose **Check connection**.

You can add a second model. It answers when the first one fails twice or takes over a minute. Read [what a model gets to see](security.md).

> So far, one model has been used for the real tests, through an address that speaks the OpenAI API. Other providers are built in but have had less testing.

## Updates

**Settings**, then **Check for updates**, compares your version with the newest release. You install updates by hand. [Releases](releases.md) lists what changed.
