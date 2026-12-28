---
title: Backups
group: Run
order: 2
summary: A copy before each release, and encrypted nightly copies away from the server that are restored as a test.
---
## Before each release

The server copies the app's databases and data folders and keeps the last five. If a copy fails, nothing is released. These copies are lost together with the server, so also keep some elsewhere.

## Every night, away from the server

Open **Status**, then **Backups**, then **Set up**.

![The list of backups of a Rails app](backups.webp) Copies of a Rails app from the tests. Each one can be tested or restored.

- **Where.** S3 storage, Azure Blob Storage, or another server that you connected.
- **When.** Every night. Seven days and four weeks are kept.
- **Proof.** Once a week, and at setup, the server restores a copy into empty databases and counts the rows.
- **Encryption.** The server encrypts each copy before it leaves. The server itself cannot open old copies. Only your recovery code can.

> Drydock shows the recovery code once. Write it down. The desktop app also keeps it in the protected storage of your computer.

| Place | Status |
| --- | --- |
| Storage that speaks the S3 protocol | [[works]] |
| Another server of yours | [[works]] |
| Amazon S3 itself and Cloudflare R2 | [[lab]] |
| Azure Blob Storage | [[lab]] |

Give the storage key only the rights to list, read and add files.

## Test and restore

- **Test** restores a copy into empty databases and leaves the live data alone.
- **Restore** replaces the live data. You type the name of the environment first, and the present data is saved. If the app does not work with the restored data, that data comes back.

## What is covered

PostgreSQL, MySQL, MongoDB and the app's data folders. Redis is not backed up. The app pauses for a moment while its folders are copied.
