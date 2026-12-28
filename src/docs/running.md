---
title: Look after a running app
nav: Status and alerts
group: Run
order: 1
summary: Health, logs, alerts, page checks and rollback for an app that is live.
---
![The Status page of a healthy app](healthy.webp) The Status page. Blue means that the last check passed.

Open **Status**, or say what you want in the chat.

| Say | You get |
| --- | --- |
| is my app healthy? | State, health check, memory and the recent log |
| set up alerts | A check every minute from the server |
| check my app's pages | A list of broken pages, files, API calls and script errors |
| roll back | A confirmation, then the version before |
| release again | The newest commit or the present state of your folder, built and tested |
| show me the record | Every approval, command and result |

## Alerts

The server itself checks the app every minute, also while your computer is off. With a webhook address you also get messages when the app is down, recovered, crashed, released, rolled back or when a release failed. Drydock also reports a full disk, a certificate that ends in less than two weeks, and waiting security updates.

When you open Drydock after an alert, the chat shows it with the log from that moment.

| Part | Status |
| --- | --- |
| Checks from the server, with the log of the moment | [[works]] |
| Messages to Slack, Discord, Teams, ntfy or another webhook | [[lab]] |

## Page check

Drydock opens the pages of the released app like a visitor. It lists broken pages, missing files, failed API calls and script errors, and suggests what to do. It never sends a form.

## Roll back

A rollback starts the version before and checks it. It does not undo changes to a database. To bring data back, use a [backup](backups.md).

## Jobs

A scheduled job shows its last runs, how long they took and what they printed. You can pause it or run it now.

![A job whose last run failed](failed.webp) A scheduled job whose last run failed. Its runs are listed below.

## Costs

**Costs** in the left bar lists what each app and server costs a month and finds what was left behind in AWS. For a server that you brought yourself, the bill of your provider counts.

## Remove an app

**Status**, then **Remove**, takes the app off the server and keeps its data. **Delete the data too** also deletes its databases, files, values and the backups on that server, after you type the name of the environment.

> Remove the app before you remove the project from Drydock. An app that is still released keeps running, and Drydock can no longer manage it.
