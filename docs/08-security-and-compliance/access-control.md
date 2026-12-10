# Access Control

> **Purpose:** Who and what may access which resources, how that is enforced, and how administrative and operational access is kept small.
> **Status:** Draft v0.1 · 2026-12-07 · Proposed
> **Related:** [Roles and permissions](../03-users-and-experience/user-roles-and-permissions.md) · [Authentication and authorization](../07-api-and-integrations/authentication-and-authorization.md) · [ADR-0005](../05-architecture/adr/0005-single-web-app-with-admin-route-group.md)

## 1. Enforcement layers

1. **Edge:** hostname/route separation for admin; middleware/proxy as a *convenience* redirect — **not** a security boundary.
2. **Application services:** `authorize(actor, action, resource)`, deny by default.
3. **Data access:** queries take an `actor` and scope by ownership/role; no unscoped repository methods exposed to UI code.
4. **Database:** separate roles; app role cannot alter schema; `audit_log` insert-only; row-level security is **not** planned for R1 (single tenant) but is an option if roles multiply.

## 2. Owner admin hardening

| Control | Detail |
|---|---|
| Second factor | Mandatory; passkey preferred; recovery codes stored offline |
| Sessions | Short idle timeout on sensitive screens; absolute timeout; revoke-all; new-device notification email |
| Re-authentication | Erasure, refunds, security settings, credential changes |
| Hostname | Optional `admin.<domain>` with host-only cookies and stricter CSP |
| Discovery | No links to admin from public pages; `noindex`; excluded from sitemap and robots disclosure |
| Rate limits and alerts | Failed-login and token-lookup spikes alert the developer |
| Audit | Every state change recorded; owner can review in the admin |
| Recovery | Documented break-glass for owner lockout, requiring identity verification, logged, followed by credential reset ([incident response](../11-deployment-and-operations/incident-response.md)) |
| Assistant access | **Not in R1.** If ever needed (R4) it is a new, narrower role via ADR, with its own MFA and audit |

## 3. Operational access

| Resource | Who | How |
|---|---|---|
| Production database | Developer only, break-glass | Read-only role by default; write access time-boxed and logged |
| Host/CI/secrets consoles | Developer; owner holds recovery for accounts they own (domain, payment gateway) | MFA on every vendor account; no shared passwords; password manager |
| Source repository | Developer | Public read; write limited; branch protection; secret-scanning push protection |
| Customer data in admin | Owner | Need-to-know; exports logged |
| Backups | Developer/provider | Encrypted; restore access restricted |

## 4. Leaving and offboarding

When anyone loses access: remove from vendor consoles, rotate shared secrets they could read, revoke sessions and tokens, review audit logs. Keep a short, private (not in this repo) list of vendor accounts and owners.

## 5. Reviews

Quarterly access review (who has which console/role), after any personnel or vendor change, and at each release gate.
