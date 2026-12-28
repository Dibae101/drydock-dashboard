---
title: Google Cloud and Azure
nav: To Google Cloud or Azure
group: Deploy
order: 4
summary: Google Cloud Run and Azure Container Apps are built, but have not run in a real account yet.
---
> In development. The full cycle runs against a stand-in for each cloud in the tests. Every command was checked with the real `gcloud` and `az` programs up to the sign-in. Do not rely on it yet.

Any other provider, such as DigitalOcean, Hetzner or Linode, works today as a [Linux server](server.md).

## What it is for

Web apps and APIs that keep no files. They sleep when nobody visits, and run in at most four copies.

## How it goes

1. Sign in once in your terminal with `gcloud auth login` or `az login`. Turn on billing and set a budget alert there.
2. On the **Where should it run?** card choose **Google Cloud Run** or **Azure Container Apps**, then the project or subscription and a region.
3. Approve the build. The first card lists what Drydock creates once in your account, such as a private image registry.
4. The rehearsal starts the new version without visitors. The release sends visitors to it. If the check then fails, they go back.

## What it sets up

- Each app runs under its own identity, which can read its own secret values and nothing else.
- Values are kept in Secret Manager or Key Vault. An older version keeps the values it was released with.
- The app stays private until you set **Who can open it** to **Anyone with the link**.
- The permissions you need are in **Files**, as `google/deployer-role.json` or `azure/deployer-role.json`.

## Not covered yet

Schedules, background workers and managed databases on these two clouds. Use a managed database of your own and save its address as a secret value.
