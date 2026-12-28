---
title: Release on every push
nav: Release on push
group: Deploy
order: 5
summary: GitHub tests and builds each push. Your server fetches the image and releases it, also while your computer is off.
---
This works for a project from GitHub that is already released to a server. Choose **Deploy on push** on the app card.

## Set it up

1. **Add one file to the repository.** Drydock writes a GitHub Actions workflow and opens GitHub with it filled in. You read it and commit it. It holds no server address and no secret.
2. **Let your server fetch the image.** Paste a GitHub token that can only read packages. It goes straight to your server. A public package needs none.

## What happens on a push

1. GitHub runs your tests, builds the image and stores it in its registry.
2. Your server looks for a new image every minute.
3. It tries a temporary copy, backs up your data, switches and checks the app.
4. If the check fails, the old version comes back.

![The log of a version that was not released](why.webp) A broken push. The new version failed in its temporary copy, and visitors kept the old one.

If a push did not go live, the Status page says so, and **Why?** shows the log.

## Good to know

- Production still gets a click on **Promote**. You can turn on pushes for production, after you type its name.
- Everyone with write access to the repository can release this way, also from another branch. Branch protection alone does not prevent that.
- If a push changes the port, the databases or the migration command, release once from Drydock.
- Each image is tried once, so a rollback stays rolled back.
- If your server restarts in the middle of a release, it brings back a working version within a minute or two.
- GitLab, Bitbucket and Jenkins are not supported for this yet.

## Previews of pull requests

Tick **Also run a private copy for each pull request**. Each open pull request then gets its own copy of the app on your server.

- A copy has its own network, empty databases and its own test values. It never reads a value of staging or production.
- It goes when the pull request closes, or after seven days without a push. At most five run at the same time.
- Only branches of the same repository get one. Code from a fork never runs on your server.
