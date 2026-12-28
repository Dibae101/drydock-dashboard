---
title: Deploy to AWS
nav: To AWS
group: Deploy
order: 3
summary: Run your app in your own AWS account. See the price and AWS's own list of changes before anything is made.
---
![Ways to run an app in AWS, each with its price](aws-light.webp|aws-dark.webp) Each way to run shows its price. One is marked as the best fit for your app.

## Ways to run

| Way | What AWS makes | Status |
| --- | --- | --- |
| Small server | One Ubuntu machine with its own network, firewall and address, from about $14 a month | [[works]] |
| Containers on Fargate, private | Your container without a server to look after | [[works]] |
| Containers on Fargate, public or with a database | The same with an HTTPS address, or with Amazon's own PostgreSQL, MySQL or Redis | [[lab]] |
| Website | A function that hands out your pages | [[works]] |
| Website on CloudFront | A private bucket behind CloudFront | [[lab]] |
| Lambda function | One function with its own role, log and address | [[works]] |
| Kubernetes on EKS | Your app in your cluster or a new one, about $146 a month for the cluster | [[lab]] |
| Any AWS service | What your CloudFormation or SAM template says | [[lab]] |

Prices are AWS list prices for us-east-1. They are estimates and not your bill.

## Set up the sign-in

Write "set up AWS" in the chat. Drydock first asks AWS whether you are connected already. If not, it opens one step at a time and remembers where you stopped.

| You sign in to AWS | What you do | What Drydock may do |
| --- | --- | --- |
| With an email address and password | Install the AWS CLI, paste one text into CloudShell, sign in as the user it made | Only things whose names start with `dd-` or `drydock` |
| With Google, Apple, GitHub or Amazon | Install the AWS CLI, sign in and choose a project | Everything in that project, so use one only for Drydock |
| Through a company portal | Install the AWS CLI, run `aws configure sso` once, sign in | What your company's role allows |

The AWS CLI must be version 2.32 or newer. You sign in on AWS's own page, so no password and no permanent key reaches Drydock. If you prefer to click, choose **I would rather click through AWS**.

A *profile* is only the nickname of a sign-in on this computer. Drydock names its own `drydock` and leaves your others alone.

## Make a release

1. Choose how the app should run.
2. If Drydock asks, allow the services once. It gives you a text to paste and says what each line is for.
3. Approve the build. AWS builds the image.
4. Read the list of changes from AWS, then release.

If a new version does not start, AWS puts the version before back, and Drydock shows the app's own last words.

## If your account is new

AWS lets a new account use some services only after it has checked the account. Drydock tries the service for a moment before the first build and deletes the trial right after. If AWS says no, nothing was built yet.

| Closed | What Drydock does instead |
| --- | --- |
| CodeBuild | Makes a machine for this one build and deletes it right after |
| CloudFront | A small function hands out the pages of a website |
| Load balancers | Containers run without one. Amazon API Gateway can give them an address |

The card also has a text you can send to AWS support to have them opened. That is free.

## Costs

![The Costs page](costs.webp) What runs, what it costs a month, and a budget alert.

**Costs** in the left bar shows what each app and server costs, sets a budget alert by email, and finds what is left after you delete something. The budget alert and AWS's own count have not run in a real account yet.

## Deliver with Jenkins

After the first release of a container app from Git, choose **Deliver with Jenkins** on the Status page. Drydock can make a Jenkins server in your account, or give you the pipeline and the policy for your own. Jenkins then builds new commits, waits for your yes if you want that, and changes only the image of the app. [[lab]]
