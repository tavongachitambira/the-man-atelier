# Environment Variables

> **Purpose:** Catalogue of configuration values, their sensitivity and the rules for handling them. Names are proposals; the auth, email and media variables depend on pending ADRs.
> **Status:** Draft v0.1 · 2026-12-07 · Proposed
> **Related:** [Environment setup](environment-setup.md) · [Security overview](../08-security-and-compliance/security-overview.md) · [Backend architecture §6](../05-architecture/backend-architecture.md)

## 1. Rules

1. All variables are **validated at startup** with a schema; the app refuses to start if a required value is missing or malformed.
2. Variables prefixed `NEXT_PUBLIC_` are **embedded in the browser bundle** — only non-secret values may use that prefix.
3. Secrets live in the host's secret store; never in the repository, logs, error reports or client code.
4. Separate values per environment (local, preview, production); preview environments never receive production secrets or data.
5. `.env.example` lists names with **fake** values only. Rotation steps exist for every secret.
6. Missing optional integrations degrade gracefully (feature flag off).

**Implemented in Slice 0** (`apps/web/src/modules/platform/env.ts`, zod): `APP_ENV` (required, no default, so a missing value can never mean "local"), `APP_URL` (http or https; https required when `APP_ENV=production`) and `DATABASE_URL` (PostgreSQL URL); `NODE_ENV` comes from the tools. The error names the variable and never echoes the value. Each later slice adds its own variables with the code that needs them. `DATABASE_MIGRATE_URL` is read only by the Prisma CLI.

## 2. Catalogue

| Name | Scope | Secret | R | Purpose |
|---|---|---|---|---|
| `APP_URL` | server + public | no | R1 | Canonical origin, used in emails and redirects |
| `NODE_ENV`, `APP_ENV` | server | no | R1 | Runtime mode and environment name |
| `DATABASE_URL` | server | **yes** | R1 | Pooled app connection (app role) |
| `DATABASE_MIGRATE_URL` | CI/deploy only | **yes** | R1 | Migrator-role connection; never available to the running app |
| `AUTH_SECRET` *(name per library)* | server | **yes** | R1 | Session/token signing — per [ADR-0007](../05-architecture/adr/0007-authentication-strategy.md) |
| `WEBAUTHN_RP_ID`, `WEBAUTHN_ORIGIN` | server | no | R1 | Passkey relying-party settings (if used) |
| `TOKEN_PEPPER` | server | **yes** | R1 | Extra secret mixed into token hashing |
| `CRON_SECRET` | server | **yes** | R1 | Authenticates scheduled job calls (`Authorization: Bearer …`), at least 32 characters. Without it the job route answers 503 |
| `EMAIL_API_KEY`, `EMAIL_FROM` | server | key **yes** | R1 | Email adapter. `EMAIL_FROM` is used now (local default `bookings@example.test`); `EMAIL_API_KEY` arrives with the production provider (ADR-0010) |
| `MAILPIT_URL` | server | no | R1 | Local only: Mailpit's web server, which accepts mail over HTTP (default `http://127.0.0.1:8025`) |
| `EMAIL_WEBHOOK_SECRET` | server | **yes** | R1 | Verify provider webhooks |
| `MEDIA_*` (provider keys, upload preset names, cloud id) | server (+ public id if required) | keys **yes** | R1 | Media adapter ([ADR-0009](../05-architecture/adr/0009-media-storage-and-delivery.md)) |
| `BOT_CHALLENGE_SITE_KEY` / `BOT_CHALLENGE_SECRET` | public / server | secret **yes** | R1 | Form protection |
| `ANALYTICS_*` | public | no | R1 | Privacy-friendly analytics id/host |
| `ERROR_TRACKING_DSN` | server (+ public if client SDK) | treat as sensitive | R1 | Error reporting |
| `NEXT_PUBLIC_OWNER_WHATSAPP` | public | no (public contact) | R1 | Click-to-chat number (E.164 without symbols) |
| `FEATURE_FLAGS` or per-flag vars | server | no | R1 | Ship R2/R3 code dark |
| `PAYMENT_KEY_ID`, `PAYMENT_KEY_SECRET`, `PAYMENT_WEBHOOK_SECRET` | server | **yes** | R2 | Gateway ([ADR-0008](../05-architecture/adr/0008-payments-razorpay-and-phasing.md)); separate test/live sets |
| `RATE_LIMIT_*` | server | no | R1 | Limits and windows |
| `REPLY_WINDOW_HOURS` | server | no | R1 | Hours the owner has to answer a request (BR-BKG-004, Q-020), 1 to 336. Required outside local: without it booking requests are refused as unavailable. Local default 24 is a DEV DEFAULT, not a business fact |

## 3. Handling

Rotate on schedule (e.g. 6–12 months) and **immediately** on suspicion or when someone with access leaves ([incident response](../11-deployment-and-operations/incident-response.md)). Secret scanning with push protection is enabled; any leaked value is treated as compromised even if removed from history.
