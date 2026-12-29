---
title: Install Drydock
nav: Install
group: Start here
order: 2
summary: Choose the right installer for Mac or Windows and verify the download.
---
## Mac and Windows

The newest version is {{version}} from {{date}}.

{{#ready}}| Computer | Installer |
| --- | --- |
| Mac with an Apple chip | [Drydock-mac-arm64-{{version}}.dmg]({{downloads}}/Drydock-mac-arm64-{{version}}.dmg) |
| Mac with an Intel chip | [Drydock-mac-x64-{{version}}.dmg]({{downloads}}/Drydock-mac-x64-{{version}}.dmg) |
| Windows, 64-bit | [Drydock-win-x64-{{version}}.exe]({{downloads}}/Drydock-win-x64-{{version}}.exe) |

These installers are unsigned. Compare the hash of your file with its entry in [SHA256SUMS.txt]({{downloads}}/SHA256SUMS.txt) before installing.{{/ready}}{{#pending}}Installers are temporarily unavailable. Check the [release history](releases.md) for updates.{{/pending}}

On a Mac:

```bash
shasum -a 256 ~/Downloads/Drydock-mac-arm64-{{version}}.dmg
```

On Windows, in PowerShell:

```powershell
Get-FileHash "$HOME\Downloads\Drydock-win-x64-{{version}}.exe"
```

> On Windows the app has passed its automatic tests and its start check. It has not been used there for real work yet.

## Connect a model

A model explains errors and writes scripts. You can deploy without one, but then you get no explanations and no suggested fixes.

1. Open **Models** in the left bar.
2. Choose OpenAI, Anthropic, OpenRouter or any address that speaks the OpenAI API.
3. Enter your key and choose **Check connection**.

You can add a second model. It answers when the first one fails twice or takes over a minute. Read [what a model gets to see](security.md).

> So far, one model has been used for the real tests, through an address that speaks the OpenAI API. Other providers are built in but have had less testing.

## Updates

Check [Releases](releases.md) for the latest version and install updates manually. Older desktop builds may still check the private GitHub repository.
