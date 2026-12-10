# Deployment Guide (Go-Live Runbook)

> **Purpose:** The sequence for releasing and for the first launch, with checks and rollback.
> **Status:** Draft v0.1 · 2026-12-07 · **Proposed** — refine once the host is chosen and code exists
> **Related:** [Deployment architecture](deployment-architecture.md) · [CI/CD](ci-cd.md) · [Quality gates](../09-testing-and-quality/quality-gates.md) · [Incident response](incident-response.md)

## 1. Every release

1. Release candidate passes **G-RC** ([quality gates](../09-testing-and-quality/quality-gates.md)).
2. Confirm a recent backup/restore point exists; read the migration notes (expand → migrate → contract).
3. Deploy to preview; smoke test on a phone.
4. Run migrations with the **migrator** role in the deploy step (never at app start).
5. Promote to production; verify the version and health endpoint.
6. Run production **smoke tests**: home loads, a service page loads, request form renders and a test submission (to a test contact) reaches the inbox, admin sign-in works, sitemap/robots resolve, emails send (Mailpit-equivalent test mailbox).
7. Watch error rate, job lateness and outbox for 30 minutes; announce completion.

## 2. Rollback

Application: redeploy the previous build (kept available). Database: migrations are backward-compatible by design (expand/contract), so rolling the app back is safe; if a migration must be reverted, use the written rollback plan or restore to the pre-release point (accepting loss since then — last resort). Feature flags disable new behaviour without a deploy.

## 3. First launch (R1) — checklist

**Owner:** final copy, photography with releases, policies reviewed (professional review done), domain and email DNS access, business profile data, Google Business Profile ready.
**Developer:**
1. Production environment, secrets, domain, TLS, redirects (https, www/apex).
2. Email authentication records (SPF, DKIM, DMARC) verified with a test email to a major mailbox provider.
3. Seed structural data; owner account created via the bootstrap step with passkey/TOTP and recovery codes saved offline.
4. Owner enters services, availability and content; developer verifies the public pages.
5. Run all **20 checks** ([quality gates §2](../09-testing-and-quality/quality-gates.md)); share the home link on WhatsApp to confirm the preview.
6. Submit the sitemap to Search Console; confirm analytics shows a live visit from a phone.
7. Verify monitoring alerts by inducing a controlled failure; verify the backup and perform a restore drill.
8. Owner acceptance: run a realistic day on the owner's phone (request → approve → email → manage → cancel).
9. Go live: switch DNS; announce; monitor closely for the first week (daily check of pending requests, outbox, errors).

## 4. First-week review

Look at M-02, M-03, M-09 ([goals](../01-product/goals-and-success-metrics.md)), error reports, owner feedback; fix top three friction points; update `HANDOFF.md` and the changelog.
