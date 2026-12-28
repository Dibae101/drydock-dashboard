---
title: What works and what comes next
nav: Roadmap
group: Project
order: 1
summary: The state of every part, with the evidence behind it. There are no dates, because a part is done when it has run for real.
---
| Word | Meaning |
| --- | --- |
| [[works]] | It ran on a rented Linux server, in a real AWS account or on GitHub |
| [[lab]] | It is written and passes tests against a local server or a stand-in for the cloud |
| [[next]] | It is not written yet, or waits for something from outside |

## Releases to a server

| Part | Status |
| --- | --- |
| Build, rehearsal, backup, migration, health check, release, rollback | [[works]] |
| Switch without a failed request | [[works]] |
| Check for known vulnerabilities before a release | [[works]] |
| Promote the tested image on the same server | [[works]] |
| Bring in an app that already runs, and hand it back | [[works]] |
| Server safety with automatic undo | [[works]] |
| Promote to another server | [[lab]] |
| Your own domain with HTTPS | [[lab]] |
| Several servers behind one load balancer | [[next]] |

## Release on push

| Part | Status |
| --- | --- |
| Public and private GitHub repositories, previews of pull requests | [[works]] |
| Mac, Windows and Linux installers for Electron apps | [[works]] |
| A token for a private image package | [[lab]] |
| GitLab, Bitbucket and Jenkins | [[next]] |

## Scripts from chat

| Part | Status |
| --- | --- |
| Scripts with approval, risk marks, typed confirmation and Stop | [[works]] |
| 25 DevOps tools installed and used | [[works]] |
| Checks that only read, without a question | [[lab]] |
| Pick up a result after a lost connection | [[lab]] |

## AWS

| Part | Status |
| --- | --- |
| Small server that Drydock makes | [[works]] |
| Lambda function | [[works]] |
| Website with the simple address | [[works]] |
| Private containers on Fargate | [[works]] |
| Search for leftovers, prices for each app | [[works]] |
| Containers with a public address, a load balancer or a database | [[lab]] |
| CloudFront | [[lab]] |
| Kubernetes on EKS | [[lab]] |
| Delivery with Jenkins | [[lab]] |
| Budget alert and AWS's own cost count | [[lab]] |

## Other clouds

| Part | Status |
| --- | --- |
| Any provider, as a Linux server | [[works]] |
| Google Cloud Run | [[lab]] |
| Azure Container Apps | [[lab]] |
| Schedules, workers and managed databases on those two | [[next]] |

## Running

| Part | Status |
| --- | --- |
| Health, logs, checks every minute, page check | [[works]] |
| Nightly encrypted backups to S3 storage or a second server, with a test restore | [[works]] |
| Backups to Amazon S3 itself, Cloudflare R2 and Azure | [[lab]] |
| Messages to Slack, Discord, Teams and ntfy | [[lab]] |

## The app itself

| Part | Status |
| --- | --- |
| Mac app | [[works]] |
| Windows app | [[lab]] |
| Second model that steps in, filter for personal data | [[lab]] |
| Signed installers | [[next]] |

## Next steps, in order

1. Run the rest of the AWS list in a real account.
2. Run HTTPS with a real domain.
3. Run Google Cloud Run and Azure Container Apps in real accounts.
4. Sign the installers.
5. Release to several servers behind one load balancer.

The [plan in the repository](https://github.com/Dibae101/drydock/blob/main/docs/plan.md) holds the details behind each line.
