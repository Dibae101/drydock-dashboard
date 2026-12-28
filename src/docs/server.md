---
title: Deploy to a Linux server
nav: To a Linux server
group: Deploy
order: 2
summary: Any provider works. Docker is the only requirement, and Drydock can install it.
---
The [first release](quickstart.md) walks you through the steps. This page explains what happens in them.

## What it can deploy

- Web apps and APIs
- Static sites
- Background workers
- One-time and scheduled jobs
- Downloadable builds

Drydock writes the build recipe for [many languages](stacks.md), or uses the Dockerfile in your repository. A new link or ZIP for the same project becomes its next version.

## Databases

If your code uses PostgreSQL, MySQL, MongoDB or Redis, Drydock starts one next to the app and hands over its address. It is not reachable from outside.

An app that writes SQLite or uploads into a folder such as `/data` keeps that folder between releases. If its database file lies next to the code, the plan says so, because each release would start with an empty one.

## The release

1. The new version starts as a temporary copy with empty databases.
2. The copy is checked for known vulnerabilities by a scanner without a network.
3. Drydock backs up the databases and data folders. If that fails, nothing is released.
4. The migration runs.
5. The new version starts beside the old one and has to pass its health check.
6. The front door leads visitors to the new version.
7. If anything fails, the old version goes on.

The first vulnerability check on a server downloads a list of about 2 GB. You can turn the check off under **Settings**, then **Monitoring and checks**.

## One version at a time

Apps that keep files stop the old version first, because two versions could damage the files. Requests then wait for a few seconds. Turn this on for any app with **Never run two versions at once** in the settings. A background worker always stops first.

## Staging and production

Each environment has its own release, values, database and address. **Promote** sends the exact tested image to another environment on the same server. Production always asks.

> Promoting to another server means that the commit is built again there. This has not run for real yet.

## Your own domain

Choose **Use your domain** on the app card. Drydock shows the DNS record you need, checks whether it has arrived, and serves the app with HTTPS. Ports 80 and 443 must be open. [[lab]]

## Disk space

When the disk has little room left, Drydock frees the part of Docker's build cache that was not used for longest, and says how much. Images, containers and data stay.

## Take your project with you

**Files**, then **Export**, downloads a ZIP with your code, its Dockerfile, a Compose file and instructions. It runs with Docker alone. It holds the names of your values, never the values.
