# Acceptance Criteria

> **Purpose:** Given/When/Then criteria for the behaviours that carry the most risk. Each criterion names the requirements it covers and is verified by test cases in [test-cases.md](../09-testing-and-quality/test-cases.md).
> **Status:** Draft v0.1 · 2026-12-07 · Proposed. Times below use placeholders (`T`, `window`) because the real values are TBD (Q-015, Q-020, Q-022).
> **Related:** [Functional requirements](functional-requirements.md) · [Business rules](business-rules.md) · [User stories](../03-users-and-experience/user-stories.md)

## 1. Requesting an appointment (R1)

| ID | Criterion | Covers |
|---|---|---|
| AC-BKG-01 | **Given** a visitor on a phone **when** they choose a service, a free time and enter valid details **then** a request is created as `REQUESTED`, the page shows the reply window, and an acknowledgement email with a manage link is queued. | FR-BKG-001, FR-BKG-003, FR-BKG-006 |
| AC-BKG-02 | **Given** a time that is already occupied by an approved entry **when** the form loads availability **then** that time is not offered; a time requested directly via a stale form is rejected with a friendly "no longer available" message and alternatives. | FR-BKG-002, BR-BKG-003 |
| AC-BKG-03 | **Given** the visitor submits with an empty or invalid field **then** each error appears next to its field, says how to fix it, and everything already typed is preserved. | FR-BKG-004 |
| AC-BKG-04 | **Given** a contact with the maximum open requests **when** it submits another **then** it is refused with a clear message and no new record is created. | FR-BKG-007, BR-BKG-005 |
| AC-BKG-05 | **Given** more than the allowed submissions from one source in a window **then** further attempts are throttled and logged; legitimate users are not blocked by the bot challenge on a normal first attempt. | FR-BKG-007 |
| AC-BKG-06 | **Given** a request undecided at `expires_at` **when** the expiry job runs **then** status is `EXPIRED` exactly once and the customer receives one expiry email with a rebooking link. | FR-BKG-011, BR-BKG-004 |
| AC-BKG-07 | **Given** a valid manage link **when** opened **then** status and allowed actions are shown without login; **given** a tampered, expired or other-appointment token **then** nothing is revealed and a generic message is shown. | FR-BKG-008 |
| AC-BKG-08 | **Given** an `APPROVED` appointment before the cut-off **when** the customer cancels **then** status is `CANCELLED`, the slot is freed, and both parties are notified; **after** the cut-off the cancel action is not offered and contact guidance is shown. | FR-BKG-009, BR-BKG-008 |
| AC-BKG-09 | **Given** an approved appointment **when** the customer requests a reschedule **then** a linked request exists, the original stays `APPROVED`, and if the new request is rejected or expires the original is unchanged. | FR-BKG-010, BR-BKG-007 |
| AC-BKG-10 | **Given** alternatives were proposed **when** the customer accepts one that has since been taken **then** acceptance fails safely with fresh alternatives and no double booking occurs. | FR-BKG-012, BR-BKG-010 |
| AC-BKG-11 | **Given** a request with reference photos **then** at most 3 files within type and size limits are accepted, they are stored privately, and a failed upload never blocks submitting the request. | FR-BKG-005 |
| AC-BKG-12 | **Given** any date or time shown to a user **then** it is in IST and the stored value is UTC. | FR-BKG-014 |

## 2. Owner decisions (R1)

| ID | Criterion | Covers |
|---|---|---|
| AC-ADM-01 | **Given** a pending request with a free slot **when** the owner approves **then** status is `APPROVED`, the interval is reserved, the customer is emailed with a calendar file, and an audit entry is written. | FR-ADM-003, FR-ADM-014, FR-NTF-001, FR-BKG-013 |
| AC-ADM-02 | **Given** two pending requests for overlapping times **when** the owner approves one **then** the other is flagged as conflicting but remains pending; approving it too is refused with the conflicting entry shown. | FR-ADM-003, FR-ADM-005, BR-BKG-002 |
| AC-ADM-03 | **Given** two approvals submitted at the same instant (two devices) for overlapping times **then** exactly one succeeds and the other receives a conflict error; the database never holds two overlapping active entries. | FR-ADM-003, NFR-DATA-001 |
| AC-ADM-04 | **Given** the owner extends the duration at approval **then** the overlap check uses the new duration and the customer message states the changed duration and estimate. | FR-ADM-003, BR-BKG-006 |
| AC-ADM-05 | **Given** the owner rejects with a reason and 2 alternatives **then** status is `COUNTER_OFFERED` and the customer receives the alternatives with accept/decline actions. | FR-ADM-004 |
| AC-ADM-06 | **Given** an unauthenticated visitor or a user without a second factor **when** requesting any admin route or action **then** access is denied and nothing about the resource is revealed. | FR-ADM-001 |
| AC-ADM-07 | **Given** a phone at 360 px **then** inbox, approve/reject and calendar are usable without horizontal scrolling and with targets ≥ 44 px. | FR-ADM-015 |
| AC-ADM-08 | **Given** the owner marks `COMPLETED` or `NO_SHOW` before the start time **then** the action is refused. | FR-ADM-011, BR-BKG-009 |
| AC-ADM-09 | **Given** pending requests **then** the inbox lists them oldest first with conflict indicators and a contact-verified badge. | FR-ADM-002 |
| AC-ADM-10 | **Given** the owner creates a block over approved appointments **then** the affected appointments are listed before saving; day and week views show appointments and blocks. | FR-ADM-006 |
| AC-ADM-11 | **Given** availability settings (weekly hours with breaks, exceptions, holidays, notice, horizon, granularity, cap) **then** the offered times respect them exactly. | FR-ADM-007 |
| AC-ADM-12 | **Given** the owner saves a service, portfolio item or setting **then** it persists, public pages refresh, and the change is audited. | FR-ADM-008, FR-ADM-009, FR-ADM-012 |
| AC-ADM-13 | **Given** the dashboard **then** it shows pending count, oldest pending age, and today's and this week's appointments, matching the database. | FR-ADM-013 |

## 3. Notifications, legal, public site (R1)

| ID | Criterion | Covers |
|---|---|---|
| AC-NTF-01 | **Given** a notification that fails to send **then** it is retried with back-off, never duplicated on success, and the failure is visible in the admin. | FR-NTF-004 |
| AC-NTF-02 | **Given** a request reaches 50% and 90% of its reply window undecided **then** the owner receives one alert at each point. | FR-NTF-002 |
| AC-NTF-03 | **Given** an approved appointment **then** a reminder is sent about 24 hours before at a sensible local hour, and no transactional email contains marketing content. | FR-NTF-003, FR-NTF-005 |
| AC-LEG-01 | **Given** the request form **then** the privacy notice is linked before submit, optional consents are unticked, and the stored record includes the notice version and timestamp. | FR-LEG-001, FR-LEG-002 |
| AC-LEG-02 | **Given** an erasure request approved by the owner **then** personal data is removed or anonymised except records the retention schedule requires, and the action is audited. | FR-LEG-003, FR-ADM-010 |
| AC-LEG-03 | **Given** a first visit with non-essential analytics configured **then** no such script loads before consent; with cookieless analytics nothing is set. | FR-LEG-004 |
| AC-LEG-04 | **Given** any public page **then** the footer shows business name, contact, address and the grievance contact. | FR-LEG-005 |
| AC-PUB-01 | **Given** any public page **then** it has a unique title and description, canonical URL, social image and valid structured data; `robots.txt` and `sitemap.xml` resolve; admin routes are excluded. | FR-PUB-008, FR-PUB-009 |
| AC-PUB-02 | **Given** an unknown URL **then** the branded 404 is shown with a route home and a 404 status. | FR-PUB-010 |
| AC-PUB-03 | **Given** a portfolio item flagged as a client image without consent **then** it cannot be published. | FR-PUB-005 |
| AC-PUB-04 | **Given** a phone at 360×640 **when** the home page loads **then** one primary call-to-action leading to the request flow is visible without scrolling. | FR-PUB-001 |
| AC-PUB-05 | **Given** the services pages **then** services are grouped by category with price type, price or range, duration and the factors that move the price, and each service has its own URL with description, suitability, preparation notes and FAQs. | FR-PUB-002, FR-PUB-003 |
| AC-PUB-06 | **Given** the portfolio **then** images are filterable by style and hair type and every informative image has alt text. | FR-PUB-004 |
| AC-PUB-07 | **Given** admin settings are changed **then** contact details, address, map link and opening hours on the site change accordingly, and each policy page shows its version and effective date. | FR-PUB-006, FR-PUB-007 |
| AC-PUB-08 | **Given** the R1 product showcase **then** no cart or purchase control is shown and available declarations (e.g. ingredients, expiry) are displayed. | FR-PUB-011 |
| AC-PUB-09 | **Given** the About page **then** it presents the stylist and offers a route to the request flow. | FR-PUB-012 |
| AC-PLT-01 | **Given** the public pages and the request flow **then** automated accessibility checks report no critical issues and keyboard-only completion of a request is possible. | FR-PLT-001 |
| AC-PLT-02 | **Given** an induced failure (site down, stuck outbox, failed backup) **then** the matching alert fires, and a backup can be restored to a scratch environment within the recovery target. | FR-PLT-002, FR-PLT-003 |
| AC-PLT-03 | **Given** the UI **then** user-facing strings come from the translation layer, not inline literals. | FR-PLT-004 |
| AC-PLT-04 | **Given** analytics is enabled **when** a visitor uses the site **then** page views and the events in the taxonomy are recorded and no event contains personal data. | FR-PLT-005 |

## 4. Commerce (R2)

| ID | Criterion | Covers |
|---|---|---|
| AC-COM-01 | **Given** a cart **then** line items, shipping and the total payable are visible before the payment step and no add-on is pre-selected. | FR-COM-001 |
| AC-COM-02 | **Given** a client attempts to submit a modified amount **then** the server ignores it and uses the stored price. | FR-COM-003 |
| AC-COM-03 | **Given** a payment completed at the gateway **when** the verified webhook arrives **then** the order becomes `PAID` once; **given** the same event is delivered twice or out of order **then** state is unchanged. | FR-COM-004, FR-COM-005 |
| AC-COM-04 | **Given** a client reports payment success but the gateway signature is invalid **then** the order is not marked paid. | FR-COM-004 |
| AC-COM-05 | **Given** one unit left and two concurrent checkouts **then** exactly one reservation succeeds and the other sees an out-of-stock message. | FR-COM-006 |
| AC-COM-06 | **Given** an unpaid reservation past its window **then** stock is released automatically. | FR-COM-006, BR-COM-002 |
| AC-COM-07 | **Given** a refund issued by the owner **then** the gateway refund, order status and audit log agree. | FR-COM-009 |
