# Backup and Recovery

> **Purpose:** Make sure the business can recover its data and service, and that recovery has been practised.
> **Status:** Draft v0.1 · 2026-12-07 · Proposed. Targets from [NFR-REC-001](../02-requirements/non-functional-requirements.md).
> **Related:** [Data integrity and migrations](../06-database/data-integrity-and-migrations.md) · [Incident response](incident-response.md) · [Privacy](../08-security-and-compliance/privacy-and-data-protection.md)

## 1. Scope and targets

| Asset | Backup | RPO (proposed) | RTO (proposed) |
|---|---|---|---|
| PostgreSQL | Provider **point-in-time recovery** (if available) + **nightly logical dump** stored encrypted with a *different* provider/account | ≤ 15 min with PITR, else ≤ 24 h | ≤ 4 h |
| Media originals | Provider storage + periodic export to separate storage | ≤ 24 h | ≤ 8 h |
| Source code and docs | Git (GitHub + local clones) | Per push | Minutes |
| Configuration/secrets inventory | Documented list (names, owners, rotation) kept **outside the public repo**; secrets in the host's manager; recovery via vendor consoles | — | ≤ 4 h |
| DNS/domain | Registrar account owned by the owner with MFA; record export kept | — | ≤ 4 h |

## 2. Rules

- Backups are **encrypted**, access-restricted, and monitored (alert on failure).
- **Restore drills:** before launch and then quarterly — restore to a scratch environment, run integrity checks and the smoke tests, record the time taken.
- Backups contain personal data: they age out within the retention window stated in the privacy notice (≈ 35 days rolling, proposed); erased customers are not re-introduced by restores (re-apply the erasure log after any restore).
- Never restore production data into non-production without anonymisation.
- Test the *procedure*, not just the backup file.

## 3. Disaster scenarios

| Scenario | Response |
|---|---|
| Accidental deletion/bad migration | Restore to a point before the event (PITR) into a scratch DB, extract or swap |
| Provider outage | Static pages may stay up from cache; communicate status; failover to the standby plan if outage > RTO (documented alternative host using the container build) |
| Compromised credentials | [Incident response](incident-response.md): rotate, restore from known-good if tampered |
| Loss of the developer's access | Owner holds recovery for domain, hosting billing, payment gateway; secrets inventory lets another developer rebuild |
| Ransomware/destruction | Offsite encrypted dump in a separate account |

## 4. Runbook (summary)

1. Declare an incident and freeze deploys. 2. Identify the last good point. 3. Restore to scratch; verify counts and the overlap constraint. 4. Switch traffic or copy data back. 5. Re-run pending jobs (they are idempotent). 6. Re-apply erasures. 7. Communicate. 8. Post-incident review.
