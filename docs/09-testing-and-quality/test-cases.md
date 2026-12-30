# Test Cases

> **Purpose:** Catalogue of test cases with IDs, level and the requirements/criteria they verify. Steps live in the test code once it exists; this list is the contract.
> **Status:** Draft v0.1 · 2026-12-07 · Proposed
> **Related:** [Acceptance criteria](../02-requirements/acceptance-criteria.md) · [Testing strategy](testing-strategy.md) · [Quality gates](quality-gates.md)

**Level:** **U** unit/property · **C** component · **I** integration (real PostgreSQL) · **E** end-to-end · **S** security · **P** performance · **M** manual/process. Every case lists what it verifies.

## Public site

| ID | Case | Lvl | Verifies | Rel |
|---|---|---|---|---|
| TC-PUB-001 | Every public page has a unique title (< 60 chars) and description (< 155) | E | AC-PUB-01, FR-PUB-008 | R1 |
| TC-PUB-002 | Open Graph/Twitter tags and 1200×630 image present on every page | E | AC-PUB-01 | R1 |
| TC-PUB-003 | `robots.txt` and `sitemap.xml` resolve; admin/manage/account excluded | E | AC-PUB-01, FR-PUB-009 | R1 |
| TC-PUB-004 | Unknown URL returns 404 status with branded page and route home | E | AC-PUB-02 | R1 |
| TC-PUB-005 | Portfolio item showing a client cannot be visible without consent | I | AC-PUB-03, FR-PUB-005 | R1 |
| TC-PUB-006 | Structured data validates for business, services (and products in R2) | E | FR-PUB-008 | R1 |
| TC-PUB-007 | Home page primary CTA visible without scrolling at 360×640 | E | AC-PUB-04, FR-PUB-001 | R1 |
| TC-PUB-008 | No horizontal scroll at 320/360/768/1280 for all public pages | E | NFR-COMPAT-001 | R1 |
| TC-PUB-009 | Informative images have alt text; decorative have empty alt | E | AC-PUB-06, FR-PUB-004, FR-PLT-001 | R1 |
| TC-PUB-010 | Services and service pages show price type/range, duration, factors; each service has its own URL with required sections | E | AC-PUB-05 | R1 |
| TC-PUB-011 | Portfolio filters by style and hair type work; images have alt text | E | AC-PUB-06 | R1 |
| TC-PUB-012 | Contact, address and hours follow admin settings; policy pages show version and effective date | I/E | AC-PUB-07 | R1 |
| TC-PUB-013 | R1 product showcase has no cart and shows declarations where data exist | E | AC-PUB-08 | R1 |
| TC-PUB-014 | About page content and request route present | E | AC-PUB-09 | R1 |

## Booking

| ID | Case | Lvl | Verifies | Rel |
|---|---|---|---|---|
| TC-BKG-001 | Valid request on a phone creates `REQUESTED`, shows reply window, queues acknowledgement | E | AC-BKG-01 | R1 |
| TC-BKG-002 | Availability excludes occupied times, respects hours/notice/horizon | I | AC-BKG-02, BR-BKG-003 | R1 |
| TC-BKG-003 | Stale form submits a taken slot → friendly message, alternatives, data preserved | E | AC-BKG-02 | R1 |
| TC-BKG-004 | Invalid/empty fields show inline errors, summary, preserved values | C/E | AC-BKG-03 | R1 |
| TC-BKG-005 | Open-request cap enforced | I | AC-BKG-04, BR-BKG-005 | R1 |
| TC-BKG-006 | Burst from one source is throttled and logged | I/S | AC-BKG-05 | R1 |
| TC-BKG-007 | Expiry job moves to `EXPIRED` once; second run sends nothing | I | AC-BKG-06, BR-BKG-004 | R1 |
| TC-BKG-008 | Valid manage link shows state; invalid/expired/other token gives uniform response | I/S | AC-BKG-07 | R1 |
| TC-BKG-009 | Cancel before cut-off frees slot and notifies; after cut-off not offered | I/E | AC-BKG-08, BR-BKG-008 | R1 |
| TC-BKG-010 | Reschedule creates linked request; original unchanged if new rejected/expired | I | AC-BKG-09, BR-BKG-007 | R1 |
| TC-BKG-011 | Accepting a taken counter-offer fails safely with fresh alternatives | I | AC-BKG-10 | R1 |
| TC-BKG-012 | Availability engine properties (no overlap, within hours, notice/horizon/buffer/granularity) | U | BR-BKG-003 | R1 |
| TC-BKG-013 | State machine allows only defined transitions | U | Business rules §1 | R1 |
| TC-BKG-014 | IST display and UTC storage with fixed clock; no DST assumption | U | AC-BKG-12, FR-BKG-014, ADR-0011 | R1 |
| TC-BKG-015 | Multi-service duration = sum + buffers | U | BR-BKG-011 | R1 |
| TC-BKG-016 | Review step shows price type/range, duration, cancellation policy and reply window before submit | E | AC-BKG-01, FR-BKG-003 | R1 |
| TC-BKG-017 | Reference photos: limit of 3, type/size rules, private storage; upload failure does not block the request | I/E | AC-BKG-11 | R1 |

## Admin

| ID | Case | Lvl | Verifies | Rel |
|---|---|---|---|---|
| TC-ADM-001 | Approve reserves the entry, queues email with calendar file, writes audit | I/E | AC-ADM-01 | R1 |
| TC-ADM-002 | Overlapping pending requests flagged; second approval refused with conflicting entry | I | AC-ADM-02 | R1 |
| TC-ADM-003 | **Concurrent approvals** of overlapping requests: exactly one succeeds; no overlapping active rows | I | AC-ADM-03, NFR-DATA-001 | R1 |
| TC-ADM-004 | Admin routes/actions denied without session and second factor | E/S | AC-ADM-06, SEC-001 | R1 |
| TC-ADM-005 | Duration extension re-checks overlap and message states the change | I | AC-ADM-04 | R1 |
| TC-ADM-006 | Reject with alternatives → `COUNTER_OFFERED` | I/E | AC-ADM-05 | R1 |
| TC-ADM-007 | Inbox, approve/reject and calendar usable at 360 px, targets ≥ 44 px | E | AC-ADM-07 | R1 |
| TC-ADM-008 | Complete/no-show before start is refused | U/I | AC-ADM-08 | R1 |
| TC-ADM-009 | Creating a block over approved appointments warns and lists them | E | AC-ADM-10, FR-ADM-006 | R1 |
| TC-ADM-010 | Price fields must match price type | I | Data invariant 4 | R1 |
| TC-ADM-011 | Every owner state change writes an audit row; app role cannot edit/delete it | I/S | SEC-016, SEC-017 | R1 |
| TC-ADM-012 | Inbox ordering, conflict indicators and verified badge | E | AC-ADM-09 | R1 |
| TC-ADM-013 | Availability settings drive offered times exactly | I | AC-ADM-11 | R1 |
| TC-ADM-014 | Saving a service, portfolio item or setting persists, refreshes public pages and is audited | I/E | AC-ADM-12 | R1 |
| TC-ADM-015 | Dashboard figures match the database | I | AC-ADM-13 | R1 |

## Notifications, legal, platform

| ID | Case | Lvl | Verifies | Rel |
|---|---|---|---|---|
| TC-NTF-001 | Outbox retries failed sends, never duplicates on success, failure visible | I | AC-NTF-01 | R1 |
| TC-NTF-002 | SLA alerts at 50% and 90% once each | I | AC-NTF-02 | R1 |
| TC-NTF-003 | Email subject, links and calendar file (`UID`, `SEQUENCE`, method) correct | E | FR-NTF-001, FR-BKG-013 | R1 |
| TC-NTF-004 | Bounce/complaint suppresses further sends | I | Notification rules | R1 |
| TC-NTF-005 | Reminder timing and hour window; transactional emails contain no marketing | I | AC-NTF-03 | R1 |
| TC-LEG-001 | Notice linked, optional consents unticked, version and time stored | E/I | AC-LEG-01 | R1 |
| TC-LEG-002 | Erasure removes/anonymises correct data, keeps required records, audited | I/E | AC-LEG-02 | R1 |
| TC-LEG-003 | No non-essential script loads before consent; cookieless sets nothing | E | AC-LEG-03 | R1 |
| TC-LEG-004 | Footer shows business, contact and grievance details | E | AC-LEG-04, FR-LEG-005 | R1 |
| TC-LEG-005 | Retention job deletes expired photos/tokens/records per schedule | I | Data dictionary §4 | R1 |
| TC-PLT-001 | axe clean on key pages; keyboard-only request completion | E | AC-PLT-01 | R1 |
| TC-PLT-002 | Lighthouse and bundle budgets met | P | NFR-PERF-001/002 | R1 |
| TC-PLT-003 | Backup restore drill succeeds within RTO | M | AC-PLT-02, FR-PLT-003, NFR-REC-001 | R1 |
| TC-PLT-004 | Health check and alerting fire on induced failure | M/I | AC-PLT-02, FR-PLT-002 | R1 |
| TC-PLT-005 | UI strings are externalised (lint/unit check for inline literals) | U | AC-PLT-03, FR-PLT-004 | R1 |
| TC-PLT-006 | Analytics events fire for the key journey; payloads contain no personal data | E | AC-PLT-04, FR-PLT-005 | R1 |

## Security

| ID | Case | Lvl | Verifies | Rel |
|---|---|---|---|---|
| TC-SEC-001 | Authorization (IDOR) matrix across all operations, roles, own/other | S/I | SEC-002 | R1 |
| TC-SEC-002 | Session cookie flags, rotation, idle/absolute timeout, revocation | S | SEC-003 | R1 |
| TC-SEC-003 | Token entropy, hashing, expiry, uniform errors, no token in `Referer` | S | SEC-004 | R1 |
| TC-SEC-004 | GET on a token link never changes state | S | SEC-005 | R1 |
| TC-SEC-005 | Server Actions: unauthenticated denied, invalid input rejected, rate-limited, DTO-only output | S | SEC-007 | R1 |
| TC-SEC-006 | Webhook signature, replay and ordering | S/I | SEC-011 | R1/R2 |
| TC-SEC-007 | Upload limits, spoofed types, EXIF stripped, private URL expiry | S | SEC-012 | R1 |
| TC-SEC-008 | Security headers present and correct | S/E | SEC-013 | R1 |
| TC-SEC-009 | App DB role cannot alter schema or update `audit_log` | I | SEC-016 | R1 |
| TC-SEC-010 | No PII or secrets in logs/error reports | S | SEC-018 | R1 |
| TC-SEC-011 | Admin hostname/cookie scope, `noindex`, absent from sitemap | S/E | SEC-024 | R1 |
| TC-SEC-012 | SAST, dependency, secret scans clean or triaged | S | SEC-019, SEC-020 | R1 |

## Commerce (R2)

| ID | Case | Lvl | Verifies | Rel |
|---|---|---|---|---|
| TC-COM-001 | Cart shows items, shipping and total before payment; nothing pre-selected | E | AC-COM-01 | R2 |
| TC-COM-002 | Tampered client amount ignored | I/S | AC-COM-02 | R2 |
| TC-COM-003 | Verified webhook marks paid once; duplicate/out-of-order is a no-op | I | AC-COM-03 | R2 |
| TC-COM-004 | Invalid signature never marks paid | I/S | AC-COM-04 | R2 |
| TC-COM-005 | Last-unit race: one reservation succeeds | I | AC-COM-05 | R2 |
| TC-COM-006 | Unpaid reservation released after TTL | I | AC-COM-06 | R2 |
| TC-COM-007 | Refund consistent across gateway, order, audit | I | AC-COM-07 | R2 |
