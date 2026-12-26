<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/banner-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="assets/banner-light.png">
  <img src="assets/banner-light.png" width="100%" alt="Chandan Teekinavar, DevOps Engineer. Kubernetes, GitOps, Terraform, AWS, GCP, Azure.">
</picture>

### I keep platforms running and releases boring.

I'm a DevOps Engineer with 3 years of experience building and operating cloud-native platforms for clients across AWS, GCP, Azure and self-hosted Kubernetes. I automate infrastructure with Terraform, Helm and FluxCD GitOps, and back it with end-to-end observability.

**[Portfolio](https://chandanteekinavar.netlify.app/)** &nbsp;·&nbsp; **[LinkedIn](https://www.linkedin.com/in/chandan-teekinavar)** &nbsp;·&nbsp; **[Email](mailto:cteekinavar@gmail.com)**

**99.9%** uptime on the clusters I operate &nbsp;·&nbsp; **30%** faster delivery for dev teams &nbsp;·&nbsp; **25%** lower MTTR &nbsp;·&nbsp; **Zero** data loss on failover

## Selected work

Most of my work lives in private company and client repositories, so the code is not public. These are three projects I delivered, with client names removed.

### Next-generation Kubernetes platform

*Internal initiative.* I architected a modern cloud-native stack to replace a legacy K3s setup built on deprecated third-party services.

| Layer | Before | After |
|---|---|---|
| Pod networking | Flannel | Cilium CNI |
| Traffic entry | Ingress | Gateway API |
| Stateful workloads | Bitnami | CloudNativePG, MariaDB Operator, Valkey |
| Email | Google mail | Self-hosted mail server |

**Result:** an IPv6-ready platform with higher throughput, 99.9% uptime for data services and lower SaaS costs.

### Enterprise cloud migration and IaC standardization

*Enterprise client.* I managed EKS and GKE cluster deployments and led the shift from manual setup to Infrastructure as Code in GitLab, with reusable Terraform modules for S3, SQS, IAM and GCS and parameterized Helm charts.

**Result:** zero-downtime releases, 70%+ less manual setup time and 40% less deployment configuration time.

### E-commerce automation and GitOps

*E-commerce client.* I owned the complete DevOps lifecycle for a full-stack e-commerce platform on AWS.

`git push` → `GitHub Actions` → `FluxCD` → `Kubernetes on AWS`

**Result:** zero-touch deployments and 60% faster releases, with AWS environments created by Terraform and Ansible.

The full case studies are on [my portfolio](https://chandanteekinavar.netlify.app/#projects).

## Public repositories

- **[ledger-lite](https://github.com/ChandanTeekinavar/ledger-lite)**: my DevOps practice lab. A microservices expense and invoice app (React, FastAPI, .NET 8) with a Dockerfile per component, a Helm chart and Kubernetes manifests, built to run locally or on AWS, GCP and Azure.
- **[chandan-portfolio](https://github.com/ChandanTeekinavar/chandan-portfolio)**: the source of my portfolio site. Astro, plain CSS, and a container yard you can throw around.

## Toolbox

| Area | Tools |
|---|---|
| Cloud | AWS, GCP, Azure, self-hosted and bare-metal |
| Kubernetes | EKS, AKS, GKE, K3s, Talos, Docker, Helm |
| IaC, CI/CD and GitOps | Terraform, Ansible, FluxCD, GitHub Actions, CircleCI, Jenkins, Azure DevOps |
| Networking | Cilium CNI, Gateway API, IPv6-only environments |
| Observability | Prometheus, Grafana, Loki, VictoriaMetrics |
| Data | PostgreSQL, CloudNativePG, MySQL, MariaDB Operator, Valkey |
| Reliability and FinOps | High availability, disaster recovery, backup and restore, incident response, cost optimization |

## Get in touch

The fastest way to reach me is email: **[cteekinavar@gmail.com](mailto:cteekinavar@gmail.com)**. I am based in India and work remotely.
