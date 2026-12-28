---
title: What is Drydock?
nav: What is Drydock?
group: Start here
order: 1
summary: Drydock is a desktop app that builds, tests and releases your app to your own server or AWS account. You talk to it in a chat, and you approve what runs.
---
Most small teams deploy with a mix of scripts, notes and memory. Drydock turns that into one conversation. You paste a link to your code or say what you need. Drydock works out the steps, writes the scripts and config, and shows each one before it runs.

> {{#preview}}Version {{version}} is a preview. Do not use it for production systems yet. {{/preview}}The [roadmap](roadmap.md) says exactly what has run for real and what has not.

## What it does

- **Builds from source.** It reads your project, finds the language, port, database and missing settings, and writes the build recipe.
- **Rehearses first.** Each version starts as a temporary copy with empty databases. Only a copy that passes its check can be released.
- **Releases without a gap.** The new version starts beside the old one. Visitors move over after the check.
- **Goes back by itself.** If the new version fails, the old one stays or returns.
- **Looks after the app.** Health, logs, alerts, backups, server safety and costs are in the same window.
- **Does other work too.** Ask for nginx, Grafana, an Ansible playbook or an OpenTofu plan, and approve the script.

## What it is not

- It is not a hosting service. Your app runs on your server or in your cloud account, and you pay your provider directly.
- It has no website to sign in to. Everything runs on your computer, and there is no Drydock account.
- It does not write to your repository. When a file belongs there, you read it and commit it yourself.

## How a release goes

1. You paste a link such as `https://github.com/you/app`.
2. You connect a server or an AWS account.
3. Drydock shows the plan and asks for settings that your code needs.
4. You approve the build. Drydock then tries a copy.
5. You approve the release. Drydock backs up your data, switches versions and checks the app.

![The start screen of Drydock](start.webp) The start screen. Say what you need, or add code, a server or an AWS account.

## Where to go next

- [Install Drydock](install.md)
- [Make a first release](quickstart.md)
- [See how it is built](architecture.md)
