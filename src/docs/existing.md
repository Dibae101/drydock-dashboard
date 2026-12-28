---
title: Bring in an app that already runs
nav: Existing apps
group: Run
order: 4
summary: Put an app that is already on your server under Drydock's care, with its data, values and address.
---
Type "what is running on this server?" or choose **An app on this server**. Drydock lists the containers, Compose apps, systemd services and nginx or Caddy sites it finds. Reading changes nothing, and Drydock sees only the names of an app's values.

## Three steps

1. **Bring in** makes a project out of one app. Its code comes from its Git repository, from its folder on the server, or from the image it runs now.
2. **Get ready.** You read a short script. It copies the app's values into a private file on the server, connects its data folders and lets its databases answer the new version. The old app is not changed.
3. **Release.** The new version is built and tried first. Then the old one stops, and the new one gets its port. Visitors waited about five seconds in the tests.

If the new version fails, the old one starts again.

## Go back

**Bring the old one back** on the Status page undoes it, with the data written since. Nothing of the old app is deleted.

> After a takeover, do not start the old Compose app with `docker compose up`. Both would want the same port.

## What it cannot bring in yet

Drydock lists these and says why:

- Apps that use the server's own network or extra rights
- Apps with several ports or their own HTTPS
- Apps behind Traefik labels
- Containers that get single files from the server
