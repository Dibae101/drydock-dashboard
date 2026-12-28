---
title: Build desktop apps
nav: Desktop apps
group: Deploy
order: 6
summary: For an Electron or Tauri project, GitHub builds installers for Mac, Windows and Linux.
---
A desktop app has no server to go to. Drydock asks **Where should it be built?** and offers GitHub, which has Mac, Windows and Linux machines.

1. **Add one file to the repository.** Drydock writes the GitHub Actions workflow. You read it and commit it.
2. **Get the installers.** The first build starts with that commit. A tag such as `v1.2.0` builds again and makes a draft release with all files and their checksums. Nothing is public until you publish the draft.
3. **Sign them before you give them to others.** Without certificates, Mac and Windows warn people who open the app. The dialog names the repository secrets that electron-builder reads. Drydock never sees them.

For Electron, the workflow also starts each packed app once. It fails if the app closes, opens no window or misses its page. That finds the usual mistake, a file that was left out of the package.

| Tool | Status |
| --- | --- |
| Electron with electron-builder | [[works]] |
| Electron Forge | [[lab]] |
| Tauri | [[lab]] |
