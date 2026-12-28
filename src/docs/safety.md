---
title: Make a server safer
nav: Server safety
group: Run
order: 3
summary: Key-only sign-in, a firewall, blocking of failed sign-ins and automatic updates, without the risk of locking yourself out.
---
Type "is my server secure?" or choose **Server safety** on the Status page. Drydock reads the settings and changes nothing. Then you choose what to change and read the exact script.

![The Server safety dialog](safety.webp) What Drydock found, and what you can change.

## What you can turn on

- **Sign in only with a key.** Passwords stop working for SSH, and the root account cannot sign in, unless you use it yourself. Then it needs a key.
- **Firewall.** Only the ports you leave ticked stay open. SSH always does. Docker opens the ports of containers past this firewall, so Drydock lists those separately.
- **Block repeated failed sign-ins** for one hour, with fail2ban. The address you use at that moment is never blocked.
- **Automatic security updates.** The server never restarts by itself.

These changes work on Ubuntu and Debian.

## You cannot lock yourself out

The server takes changes to sign-in and firewall back after five minutes, unless a completely new sign-in from your computer has worked. This also happens if the server restarts in between. It was tested with two real lock-outs.

## An account for Drydock

Drydock can create an account named `drydock` with its own key and without administrator rights.

> The account can use Docker, and Docker can reach everything on the server. It keeps Drydock's access apart from yours, but it does not lock Drydock in.

## Take Drydock off a server

**Take Drydock off this server** ends all checks, alerts, releases on push, previews and backups that Drydock runs there. It deletes its account, tokens and keys. Your apps and their data stay and keep running.
