---
title: How Drydock is built
nav: Architecture
group: Start here
order: 5
wide: yes
summary: One engine and one window on your computer, no service in between, and a person between every suggestion and every change.
---
{{map}}

Gold waits for you. Blue goes on after your approval. Red ends there, and nothing runs.

## The parts

| Part | What it is | What it does |
| --- | --- | --- |
| Window | Electron, with plain JavaScript and no framework | Shows the chat, approvals, files, status and costs |
| Engine | One Go program without other Go packages | Reads projects, writes plans, checks approvals, runs steps and keeps the record |
| Project folder | Plain files on your computer | Holds the plan, scripts, generated config and the record |
| Key store | Keychain on a Mac, DPAPI on Windows | Keeps secret values and recovery codes, if you ask it to |
| Model | A service you choose | Explains, writes scripts and suggests fixes |
| Target | Your Linux server or AWS account | Builds and runs the app |

The window talks to the engine only on your own computer, at `127.0.0.1`. The desktop app makes a new secret at each start, and the engine refuses every request without it. A website in your browser cannot give it orders.

## From a request to a change

1. **Look.** The engine reads a fixed copy of your code and the state of the target.
2. **Plan.** It decides the steps by fixed rules. The model may suggest scripts and changes, but a suggestion is only text.
3. **Mark.** The engine, not the model, marks lines that delete data, change the firewall or sign-in, or run code from the internet.
4. **Approve.** You read the exact text. The approval is tied to its fingerprint and to the machine.
5. **Run.** The engine sends it over SSH, or to AWS through the AWS command line.
6. **Check.** It reads the result, tests the app and writes the record.

> Text in a repository, a file name, a log or a web page is treated as data. It cannot approve anything, choose a machine or change a rule.

## On a Linux server

Each app gets a folder in `~/.drydock/apps` and its own Docker network.

- **Front door.** A small Caddy container keeps the address of the app and leads visitors to one version.
- **Two versions.** The new version starts beside the old one. The door switches after the check. The old one stays for a rollback.
- **Apps that keep files.** These run one version at a time. Requests wait for a few seconds instead of failing.
- **Databases.** PostgreSQL, MySQL, MongoDB or Redis run next to the app and are not reachable from outside.
- **Checks.** A timer on the server itself tests the app every minute, also while your computer is off.

In a test with ten requests each second, 1,323 requests were sent during releases, a rollback and restarts. All were answered.

## In AWS

Drydock describes each app as one CloudFormation stack. AWS works out the list of changes, and you read that list before anything happens. If a new version does not start, AWS puts the old one back.

- You sign in on AWS's own page. No password and no permanent key reaches Drydock.
- Drydock works as its own user. The user reaches only things whose names start with `dd-` or `drydock`.
- Each role of an app is held to the same limits.
- AWS builds the image, not your computer.

Read more in [Deploy to AWS](aws.md).

## Release on push

GitHub Actions tests and builds each push, and stores the image. Your server looks for a new image every minute, tries it, backs up and switches. GitHub never gets a sign-in for your server. Read more in [Release on every push](push.md).

## Where things are stored

| What | Where |
| --- | --- |
| Projects, chats, scripts, record | On your computer |
| Secret values of a server app | In a private file on that server |
| Secret values of an AWS app | In AWS Secrets Manager |
| Database copies | On the server, and in storage you choose |
| Your model's key | In memory, or encrypted by your system |

## Size

The engine has about 41,000 lines of Go. It is tested by 442 Go tests and 274 tests of the window. Each release is tested on Mac with both chips and on Windows before it is published.
