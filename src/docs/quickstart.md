---
title: Make a first release
nav: First release
group: Start here
order: 3
summary: Take an app from a Git link to a running version on your own Linux server.
---
You need a Linux server that you can reach over SSH, and an app. A small server is enough: one processor and 2 GB of memory work for most small apps. Large Java or Next.js builds need more.

## 1. Add your code

Paste a link in the chat, for example `https://github.com/you/app`. A Git SSH address, a folder or a ZIP works too. Drydock makes a fixed copy of that version and reads it.

## 2. Connect a server

Paste the address and the path of your key into the chat:

```text
ubuntu@203.0.113.10 ~/Downloads/server.pem
```

Drydock shows the fingerprint of the server. Compare it with the one in your provider's console before you confirm. This proves that you talk to your own machine.

![The card that asks where the project should run](where.webp) Drydock asks where the project should run.

## 3. Prepare the server

Docker is the only thing the server needs. If it is missing on Ubuntu 22.04 or newer, Drydock shows you the installation script and runs it after you approve it.

## 4. Fill in the settings

If your code reads settings such as `SMTP_PASSWORD` that have no default, Drydock asks for them in a private form. **Use a .env file** fills it in for you. The values go to your server, never to the chat or the model.

## 5. Build and rehearse

Approve the build. Drydock builds the image on your server and starts a temporary copy with its own empty database. The copy has to answer its health check.

## 6. Release

Read the release card and approve it. It says what changes, which data is backed up first, and which known vulnerabilities an update would fix.

![A Go service after its release](released.webp) A Go service after its rehearsal and release.

Your app is private to the server at first. **Open app** shows it through your SSH connection.

## 7. Make it public

Open **Settings**, then **Where it is served**. Enter a domain, or allow anyone. Your provider's firewall must let the port through, or ports 80 and 443 for a domain.

> A public domain with HTTPS is built but has not run with a real domain yet.

## Next

- [Release on every push](push.md)
- [Set up alerts and look at logs](running.md)
- [Keep backups somewhere else](backups.md)
