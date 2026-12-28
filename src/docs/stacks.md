---
title: Tested stacks and tools
nav: Tested stacks
group: Trust
order: 2
summary: What was really built, released and used, and what is only covered by automatic tests.
---
"Works today" on this page means that it ran on a rented Linux server or in a real AWS account, with a real app. The last test runs were on 25 and 26 December 2026.

## Languages and frameworks

| Stack | Tested with | Status |
| --- | --- | --- |
| Python | Flask, Django, FastAPI, a machine learning model, a scheduled job, a one-time script | [[works]] |
| Node.js | Plain Node.js, with MySQL and with MongoDB | [[works]] |
| Java | Spring with PostgreSQL | [[works]] |
| .NET | ASP.NET with PostgreSQL | [[works]] |
| PHP | With PostgreSQL | [[works]] |
| Ruby | Rails with PostgreSQL, Sinatra | [[works]] |
| Elixir | With PostgreSQL | [[works]] |
| Go, Rust, Deno | A web service each | [[works]] |
| Static site | Plain pages | [[works]] |
| Your own Dockerfile | A background worker | [[works]] |
| Electron | Installers for Mac, Windows and Linux | [[works]] |
| Tauri, Electron Forge | Generated files only | [[lab]] |

## Databases

| Database | Status |
| --- | --- |
| PostgreSQL, MySQL, MongoDB, with backup and restore | [[works]] |
| Redis, without backup | [[works]] |
| SQLite and uploads in a kept folder | [[works]] |
| Amazon RDS and ElastiCache | [[lab]] |

## Tools used from the chat

These were installed and used on a Linux server by scripts that Drydock showed first.

<ul class="marks small">
<li><img src="../assets/marks/kubernetes.svg" width="28" height="28" alt="" loading="lazy">Kubernetes (k3s)</li>
<li><img src="../assets/marks/helm.svg" width="28" height="28" alt="" loading="lazy">Helm</li>
<li><img src="../assets/marks/argocd.svg" width="28" height="28" alt="" loading="lazy">Argo CD</li>
<li><img src="../assets/marks/terraform.svg" width="28" height="28" alt="" loading="lazy">Terraform</li>
<li><img src="../assets/marks/ansible.svg" width="28" height="28" alt="" loading="lazy">Ansible</li>
<li><img src="../assets/marks/pulumi.svg" width="28" height="28" alt="" loading="lazy">Pulumi</li>
<li><img src="../assets/marks/packer.svg" width="28" height="28" alt="" loading="lazy">Packer</li>
<li><img src="../assets/marks/prometheus.svg" width="28" height="28" alt="" loading="lazy">Prometheus</li>
<li><img src="../assets/marks/grafana.svg" width="28" height="28" alt="" loading="lazy">Grafana</li>
<li><img src="../assets/marks/grafanaloki.svg" width="28" height="28" alt="" loading="lazy">Loki</li>
<li><img src="../assets/marks/opentelemetry.svg" width="28" height="28" alt="" loading="lazy">OpenTelemetry</li>
<li><img src="../assets/marks/podman.svg" width="28" height="28" alt="" loading="lazy">Podman</li>
</ul>

Also run: Jenkins, Nomad, kustomize, Flux, Tekton, OpenTofu, Alertmanager, Jaeger, Trivy, Syft, ShellCheck, Buildah and Skopeo.

Harbor and a GitLab server were too large for the test machine and were not run.

![The tool library in the app](tools.webp) The tool library has 51 tools. A tool in the library has a guide for the model. That does not mean that every one was tested.

## Servers

| System | Status |
| --- | --- |
| Ubuntu 24.04 and 26.04 | [[works]] |
| Debian 12, for server safety | [[works]] |
| Other Linux systems with Docker | [[lab]] |

## Your computer

| System | Status |
| --- | --- |
| Mac with an Apple chip | [[works]] |
| Mac with an Intel chip | [[lab]] |
| Windows, 64-bit | [[lab]] |

The last two pass all automatic tests and the start check of the packed app, but nobody has used them for real work yet.
