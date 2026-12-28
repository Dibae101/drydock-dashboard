---
title: Words Drydock uses
nav: Words and ideas
group: Start here
order: 4
summary: A short guide to the terms on the screen and the rules behind them.
---
## Your turn

One gold card shows the next thing that Drydock needs from you. If there is no gold card, nothing waits for you. The model reads the same facts as the card, so the two cannot disagree.

## Approval

An approval covers the exact text of a script or plan and the exact machine it runs on. If either changes, the approval is void and Drydock asks again.

## Ask and Auto

The switch in the chat box decides how much Drydock does alone.

| Mode | What runs without a question |
| --- | --- |
| Ask | Nothing |
| Auto | Builds, rehearsals and releases outside production |

Production, missing values, critical vulnerabilities and scripts that change something wait for you in both modes.

## Rehearsal

A temporary copy of the new version, with its own network and empty databases. It has to start and pass its health check. Drydock then removes it. A rehearsal never touches live data.

## Release

The step that puts a version live. Drydock backs up the data, runs the migration, starts the new version beside the old one, checks it, and then moves visitors over.

## Environment

Staging, production or any other name. Each has its own release, values, database and address. **Promote** sends the tested image from one environment to another on the same server.

## The three colors

| Color | Meaning |
| --- | --- |
| Blue | It runs, or this step is done |
| Gold | It waits for you |
| Red | It stopped or failed |

The mark next to a status also changes its shape. A broken line means failure, so you do not depend on the color alone.

## Record

A list of every approval, command and result in a project. Each entry carries the fingerprint of the one before, so a changed or missing entry shows. Open it with **Files**, then **Record**.
