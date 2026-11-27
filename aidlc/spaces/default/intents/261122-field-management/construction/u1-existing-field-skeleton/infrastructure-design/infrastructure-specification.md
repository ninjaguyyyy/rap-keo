# Infrastructure Specification — U1

## Sources

- `nfr-design/performance-design.md`
- `nfr-design/security-design.md`
- `nfr-design/scalability-design.md`
- `nfr-design/reliability-design.md`
- `nfr-design/observability-design.md`
- `nfr-design/logical-components.md`
- `inception/domain-design/components.md`
- `functional-design/functional-spec.md`
- `inception/contract-design/contract-summary.md`

## Deployment

| Facet | Choice | Rationale |
|---|---|---|
| Compute model | Provider-neutral managed Next.js server runtime; target not yet selected | Repo is one Next.js App Router monolith with Server Actions and Node DB adapter; no evidence for containers/serverless split. |
| Networking topology | Public HTTPS ingress to app; outbound TLS to Supabase PostgreSQL; no private VPC assumed | U1 is a web app with no separate internal services; keep topology compatible with hosting provider. |
| Storage strategy | Supabase PostgreSQL + PostGIS as source of truth; local Docker parity for development | Existing Prisma/PostGIS model; no object store/cache change for Field feature. |
| Environments | local, staging, production | Local uses Docker; staging auto-deploys; production requires manual approval. |
| IaC approach | GitHub Actions + reviewed Prisma migration + provider-agnostic deployment hook; hosting IaC deferred until provider chosen | No AWS/Vercel/Render IaC exists. Do not invent cloud resources. |
| Resource sizing | Start with Supabase pilot tier selected by account; connection pool enough for concurrency 5 tests and app baseline | NFR workload is bounded; scale only after benchmark/usage evidence. |
| Secrets | GitHub repository secrets for CI and environment-scoped secrets for staging/production; no secrets in files | Existing repo convention and GitHub Environments choice. |
| Artifact storage | GitHub Actions artifacts for coverage/EXPLAIN/migration evidence; deploy artifact retained by hosting provider | Unit quality and rollback evidence must survive the job. |

## Infrastructure Services

| Service | Role | Configuration | Notes |
|---|---|---|---|
| Supabase PostgreSQL/PostGIS | database | Two endpoints: runtime `DATABASE_URL` via Supabase transaction pooler with `sslmode=verify-full`; migration `DIRECT_URL` via session/direct endpoint with `sslmode=verify-full`; transaction/lock capable | Runtime role: CONNECT/SELECT/INSERT/UPDATE only for owned tables; migration role: scoped DDL/ALTER/CREATE INDEX. Backups follow Supabase account plan. |
| Local PostGIS container | database | `postgis/postgis:16-3.4`, healthcheck, port 5433, persistent local volume | CI integration service may reuse same image/config; local URLs may use dev TLS disabled only inside container network. |
| Next.js managed runtime | compute | Provider not selected; Node-compatible, supports `pnpm` build, Server Actions, server-only Prisma | Deployment interface is HTTPS URL + environment variables. |
| GitHub Actions runner | CI/CD | Ubuntu runner, Node/pnpm, local PostGIS service for integration jobs | Existing repo already uses GitHub Actions. |
| Hosting log collector | monitoring | Structured console JSON from `FieldObservabilityAdapter`; environment/provider retention <=30d staging, <=90d production target | No external telemetry dependency. |
| GitHub Actions Artifacts | evidence | Coverage, test output, benchmark JSON, EXPLAIN, migration report, rollback matrix | Retain at least 30 days or one active release cycle. |

## Shared Infrastructure

| Shared Resource | Owner Unit | Consumer Units | Access Boundary |
|---|---|---|---|
| Supabase database | U1 foundation + existing app owner | U1–U4 and existing features | One `DATABASE_URL`, least-privilege runtime role; migration credentials available only in deploy job |
| GitHub repository secrets | Solo maintainer | CI/CD workflows | Environment approval and scoped secrets; no PR untrusted-secret access |
| Hosting console logs | Platform/provider | U1 runtime + operations | Structured/redacted feature adapter; operators only |
| Coverage/benchmark artifacts | U1 quality pipeline | U1–U4 checkpoints | Immutable job artifacts, no app access |

## Environment Parity

| Concern | Local | Staging | Production |
|---|---|---|---|
| DB engine | PostgreSQL 16/PostGIS 3.4 Docker | Supabase Postgres/PostGIS | Supabase Postgres/PostGIS |
| Schema | same migration files | same files | same files after staging evidence |
| Feature flags | U1 existing/none only; U2 new off | Same as build artifact | Same approved artifact |
| Data | seeded fixture | staging data | production data, backups |
| Search benchmark | runs in CI/local | 100-request canonical gate | sampled operational SLI, no load test against live production |

## Deferred Provider Selection

The concrete hosting provider, domain/DNS, region, horizontal scaling policy and IaC template are deliberately deferred. Selecting them later must preserve HTTPS, Node compatibility, Supabase outbound TLS, environment-scoped secrets, rollback artifact access and staging/production separation.
