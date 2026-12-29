---
title: Limits and help
nav: Limits and help
group: Trust
order: 3
summary: What Drydock cannot do yet, and what to try when something stops.
---
## Limits

{{#preview}}- Version {{version}} is a preview. Do not use it for production systems yet.
{{/preview}}- Each release goes to one server. There is no load balancing between several servers.
- Several apps in one repository are separate projects, not one release.
- Automatic installation of Docker needs Ubuntu 22.04 or newer and `sudo` without a password.
- Lambda packages can be up to 250 MB unpacked. Apps that keep data in local files need a server.
- Release on push works with GitHub only.
- Redis is not backed up.
- Rolling back an app does not undo changes to its database.
- Drydock never writes to your repository and opens no pull requests.
- On Windows, Drydock deploys to servers and AWS. It does not run apps on the Windows computer itself.

## If a build or release fails

1. Read the last lines of the log in the chat. The likely cause stands above them.
2. Choose **Ask Drydock to fix it**. Your model gets the log and suggests a change. You accept or reject it.
3. Build again. The live version was not touched.

## If Drydock cannot reach your server

- **Permission denied.** The user name or the key is wrong. On Ubuntu machines in AWS the user is `ubuntu`.
- **Timed out.** Your provider's firewall must let port 22 through from your address. The address may have changed after a restart.
- **The fingerprint changed.** Drydock refuses to connect. If you did not rebuild the server, do not go on. Find out why first.

## If a visitor cannot open the app

An app is private at first. Open **Settings**, then **Where it is served**, and choose who may open it. Then let the port through your provider's firewall.

## If AWS says no

Drydock shows AWS's own sentence and the next way to go. New accounts often have CodeBuild, CloudFront or load balancers closed. Read [If your account is new](aws.md#if-your-account-is-new).

## Ask or report

For a documentation issue, [report a problem with the website](https://github.com/Dibae101/drydock-dashboard/issues). Include the affected page and your version. Remove addresses, logs and secret values before posting.
