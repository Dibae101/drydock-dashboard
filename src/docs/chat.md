---
title: Ask for work in the chat
nav: Scripts from chat
group: Deploy
order: 1
summary: Say what you need on a server. Drydock writes the script and its files, and runs them after you approve.
---
You do not need a project for this. Connect a server and ask, for example:

- "Look over my server and tell me what needs attention"
- "Set up nginx with HTTPS in front of my app"
- "Run Grafana and Prometheus with Docker Compose"
- "Write an Ansible playbook that hardens SSH"

## Read before you run

![A script that waits for approval](approve-light.webp|approve-dark.webp) A sample project. The two risky lines are marked, and the script needs the address of the server typed.

The card shows the whole script and its files, the machine, how to undo it, and lines that can hurt. Then you choose **Run it**, **Edit** or **Not now**.

- Drydock itself marks risky lines. The model has no say in that.
- A script that can destroy something runs only after you type the name of the machine.
- Applying an OpenTofu or Terraform plan that removes something, or one that Drydock has not seen, also needs the typed name.
- Scripts never contain secret values. Drydock refuses one that does.

## While it runs

Output appears as it comes. **Stop** ends the script and everything it started, also commands started with `sudo`. If your connection drops, Drydock picks up the result later.

When it is done, the model reads the output and suggests the next step or a corrected script. Each change waits for you.

## Your own commands

Type `$` and a command, or paste a script in a code block:

```text
$ df -h
```

## Checks without a question

You can allow **checks that only read** to run without asking. Drydock decides what counts, not the model. It accepts only simple commands from a fixed list.

## Where scripts live

Scripts share one folder on the server, `~/.drydock/work/<project>`, so OpenTofu state and earlier files are still there next time. Each script that ran is also saved in your project under `scripts/`.

## Infrastructure plans

For OpenTofu, Terraform and Pulumi, Drydock shows a summary before anything is applied: what is removed or replaced first, what the internet can reach, and what the new parts cost. Prices are US list prices, and unknown ones are named as unknown.
