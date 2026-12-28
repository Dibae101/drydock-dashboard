---
title: Secrets and models
group: Trust
order: 1
summary: Where your secret values go, what a model gets to see, and what protects you from a wrong suggestion.
---
## Secret values

Enter them only in the private form. They never reach the project, the chat, a log or a model.

| Where the app runs | Where the values are kept |
| --- | --- |
| Your server | A file that only that account can read, `~/.drydock/apps/<app>/env` |
| AWS | Secrets Manager |
| Google Cloud, Azure | Secret Manager, Key Vault |
| Your computer | In memory, or encrypted with your system sign-in if you tick **Remember them** |

**Test the values** signs in once from your server to your mail server, OpenAI, Anthropic, Google Gemini, Stripe or SendGrid. Nothing is sent or bought.

## What a model sees

A model sees code, logs and the output of scripts, after Drydock has filtered them.

- Values that look like keys, passwords or tokens are removed.
- Email addresses, phone numbers and card numbers are replaced before the text leaves your computer, and put back in the answer.
- You decide if a project's code may be shared at all.

> Filters can miss something. Treat the choice of your model provider like the choice of any company that sees your code.

## What a model can do

It can suggest a script, a change to a file or an answer. That is all.

- It cannot approve anything.
- It does not decide which lines are risky. The engine does, by fixed rules.
- It does not decide what is live. If its answer contradicts Drydock's own record, the answer is corrected.
- Orders hidden in a repository, a file name, a log or a page are treated as data. The tests include a model that obeys such orders, and they still lead to nothing.

## What an approval means

- It covers the exact bytes and the exact machine.
- A script that destroys something needs the name of the machine typed.
- A known server whose fingerprint changed is refused.

## The local engine

The engine listens only on `127.0.0.1`. The desktop app makes a new secret at each start and sends it with each request, so a website in your browser cannot use the engine.

## The record

**Files**, then **Record**, lists every approval, command and result. Each entry carries the fingerprint of the one before. A changed or missing entry shows. You can download it.

## Report a weakness

Please do not write details of a security problem in a public issue. Open an issue that only says you found one, and ask for a private way to send it.
