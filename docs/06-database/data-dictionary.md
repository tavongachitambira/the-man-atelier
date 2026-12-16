# Data Dictionary

> **Purpose:** Enumerations, field semantics, privacy classification and proposed retention, so developers, the owner and reviewers read the same meanings.
> **Status:** Draft v0.1 · 2026-12-07 · Proposed. **Retention periods are proposals, not legal advice**; confirm with the owner's accountant and counsel (Q-055).
> **Related:** [Schema](database-schema.md) · [Privacy and data protection](../08-security-and-compliance/privacy-and-data-protection.md) · [Glossary](../00-start-here/project-glossary.md)

## 1. Enumerations

| Enum | Values |
|---|---|
| `appointment.status` | `REQUESTED`, `COUNTER_OFFERED`, `APPROVED`, `REJECTED`, `EXPIRED`, `CANCELLED`, `RESCHEDULED`, `COMPLETED`, `NO_SHOW` (R3 may add `AWAITING_DEPOSIT`) |
| `service.price_type` | `FIXED`, `FROM`, `RANGE`, `CONSULTATION` |
| `schedule_entry.kind` / `status` | `APPOINTMENT`, `BLOCK` / `ACTIVE`, `RELEASED` |
| `availability_exception.kind` | `CLOSED`, `EXTRA_HOURS` |
| `consent_record.purpose` | `PRIVACY_NOTICE_ACK`, `MARKETING_EMAIL`, `PHOTO_PUBLICATION`, `TESTIMONIAL`, *(R3)* `MARKETING_WHATSAPP` |
| `media_asset.kind` | `PUBLIC_IMAGE`, `PRIVATE_REFERENCE` |
| `outbox_event.status` | `PENDING`, `PROCESSING`, `DONE`, `FAILED` |
| `customer_order.status` *(R2)* | `PENDING_PAYMENT`, `PAYMENT_FAILED`, `PAID`, `PACKED`, `SHIPPED`, `DELIVERED`, `READY_FOR_PICKUP`, `COLLECTED`, `CANCELLED`, `RETURN_REQUESTED`, `REFUNDED`, `EXPIRED` |
| `rejection reason` (config list) | e.g. unavailable time, service not offered, needs consultation first, other *(final list from owner)* |

## 2. Classification

| Class | Meaning | Examples |
|---|---|---|
| **P0 Public** | Published content | Services, portfolio (consented), policies |
| **P1 Internal** | Business data, not personal | Availability rules, settings, job runs |
| **P2 Personal** | Identifies a person | Customer name, email, phone; appointment history |
| **P3 Confidential** | Personal and sensitive in context | Consultation answers (may reveal health-adjacent facts such as scalp conditions or allergies), private notes, **reference photos**, audit before/after containing P2 |
| **S Secret** | Credentials and keys | Token hashes, session ids, provider keys (never in the database in plain form) |

Photos and free-text fields can contain more than intended (faces, children, health): treat as P3 even when optional.

## 3. Field semantics worth stating

| Field | Meaning |
|---|---|
| `appointment.reply_by` | Deadline for an owner decision; derived from the reply window at submission |
| `appointment.contact_verified_at` | Set when the manage link is first opened (proves email access) |
| `appointment.estimate_*` | Customer-facing estimate shown at request; the owner may change it at approval |
| `schedule_entry.end_at` | Appointment end **including** buffer |
| `availability_rule.weekday` | 0 = Sunday … 6 = Saturday (the numbering of PostgreSQL's `extract(dow)` and JavaScript's `getDay()`) |
| `availability_rule` / `availability_exception` `start_local`, `end_local` | Local clock times in the business time zone (`business_profile.timezone`), never instants (ADR-0011). A window is half-open: `[start_local, end_local)` |
| `availability_rule.valid_from`, `valid_to` | Inclusive local dates; null means unbounded |
| `availability_exception` | `CLOSED` without times closes the whole local day (a holiday); `CLOSED` with times removes that part of the day; `EXTRA_HOURS` adds working time. A closure always wins over extra hours |
| `business_profile.min_notice_minutes` | A start is offered only at or after *now + this many minutes* (BR-BKG-003) |
| `business_profile.booking_horizon_days` | Starts are offered on local dates from today through today + N days, inclusive; 0 means today only |
| `business_profile.slot_granularity_minutes` | Offered starts fall on multiples of this many minutes after local midnight |
| `business_profile.daily_cap` | Maximum active appointments per local day, by start time; null means no cap |
| `*_paise` | Integer paise (₹1 = 100 paise) |
| `tax_rate_bp` | Basis points (1800 = 18%) — rates are TBD with the owner's CA |
| `customer.erased_at` | Set when personal fields were removed/anonymised on request |

## 4. Proposed retention (to be confirmed)

| Data | Proposed retention | Mechanism |
|---|---|---|
| Reference photos (P3) | Delete 30 days after the appointment ends or is cancelled/expired | `cleanup` job via `delete_after` |
| Consultation answers (P3) | 12 months after the last appointment | Job nulls the field |
| Customer record (P2) | While active; anonymise after 24 months of inactivity unless the owner keeps a lawful basis | Job + owner review |
| Manage tokens | 30 days after the appointment, or on revocation | Job |
| Orders, invoices, payments (R2) | **Statutory period — TBD with accountant** | Retain minimal fields; anonymise customer link after the period |
| Consent records | Minimal proof kept for the retention of the data they cover | With the customer record |
| Audit log | 24 months | Job |
| Webhook and outbox rows | 90 days / 30 days after completion | Job |
| Backups | Rolling ≈ 35 days; erasure propagates when backups expire | Provider setting |
