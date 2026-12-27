# Logical Database Schema

> **Purpose:** Table-level specification (columns, constraints, indexes) that a Prisma schema and migrations will implement. This is **documentation, not an implementation file**.
> **Status:** Draft v0.1 · 2026-12-07 · Proposed. Types are logical (`text`, `int`, `timestamptz`, …). Every table also has `created_at`, and mutable tables `updated_at`, `timestamptz not null default now()`.
> **Related:** [Data model](data-model.md) · [Data dictionary](data-dictionary.md) · [ERD](entity-relationship-diagram.md) · [ADR-0006](../05-architecture/adr/0006-owner-approved-booking-model.md)

PK = primary key; FK = foreign key; U = unique; CK = check. Enumerations are defined in the [data dictionary](data-dictionary.md).

## R1 — configuration and catalogue

> **Implemented in Slice 1** (migrations `20261215100000_catalogue_and_availability` and `20261215100100_catalogue_and_availability_checks`): `business_profile`, `service_category`, `service`, `availability_rule`, `availability_exception`. Tables and columns arrive with the slice that first needs them, so `business_profile` carries only `timezone`, `min_notice_minutes`, `booking_horizon_days`, `slot_granularity_minutes` and `daily_cap` for now; the contact, address and grievance columns follow with the slices that use them. Checks added beyond this document: `business_profile` singleton (`id = 1`), non-negative notice and horizon, positive granularity and cap, non-blank time zone; non-negative prices; RANGE needs `max ≥ min`; `availability_rule.valid_to ≥ valid_from`; an `availability_exception` with times needs both, with the end after the start (only `CLOSED` may omit both). Weekday numbering and the local-time columns are defined in the [data dictionary](data-dictionary.md).

**business_profile** *(singleton)* — `id`; `display_name`; `legal_name` *(TBD, Q-002)*; `email`; `phone_e164`; address lines, `city`, `state`, `postal_code` *(TBD, Q-003)*; `map_url`; `timezone` default `Asia/Kolkata`; `reply_window_minutes` *(Q-020)*; `cancel_cutoff_minutes` *(Q-022)*; `min_notice_minutes`; `booking_horizon_days`; `slot_granularity_minutes`; `daily_cap` null; `grievance_name`, `grievance_email`. CK single row.

**staff** — `id`; `display_name`; `is_active`. One seeded row (the owner).

**service_category** — `id`; `slug` U; `name`; `sort_order`; `is_visible`.

**service** — `id`; `category_id` FK; `slug` U; `name`; `summary`; `body`; `suitability`; `preparation`; `price_type` enum; `price_min_paise` int null; `price_max_paise` int null; `price_factors` text[]; `duration_minutes` int CK > 0; `buffer_minutes` int CK ≥ 0; `is_visible`; `sort_order`. **CK** price fields consistent with `price_type` (invariant 4). Index `(category_id, sort_order)`.

## R1 — scheduling

**availability_rule** — `id`; `staff_id` FK; `weekday` smallint CK 0–6; `start_local` time; `end_local` time; `valid_from` date null; `valid_to` date null. CK `end_local > start_local`. Several rows per weekday express breaks. Index `(staff_id, weekday)`.

**availability_exception** — `id`; `staff_id` FK; `local_date` date; `kind` enum (`CLOSED`, `EXTRA_HOURS`); `start_local`, `end_local` null; `reason`. U `(staff_id, local_date, kind, start_local)`.

**schedule_entry** — `id`; `staff_id` FK; `kind` enum (`APPOINTMENT`, `BLOCK`); `start_at` timestamptz; `end_at` timestamptz (includes buffer); `status` enum (`ACTIVE`, `RELEASED`); `appointment_id` FK null U; `reason` text null. CK `end_at > start_at`; CK `kind='APPOINTMENT' ⇒ appointment_id not null`. **Exclusion constraint** (custom SQL): `EXCLUDE USING gist (staff_id WITH =, tstzrange(start_at,end_at,'[)') WITH &&) WHERE (status='ACTIVE')`. Index `(staff_id, start_at)`.

## R1 — booking and customers

**customer** — `id`; `name`; `email` citext U; `phone_e164`; `first_seen_at`; `last_seen_at`; `erased_at` null. Minimal by design (BR-DAT-005).

**customer_note** — `id`; `customer_id` FK; `body`; `author_user_id` FK. Confidential.

**consent_record** — `id`; `customer_id` FK; `purpose` enum; `granted` bool; `policy_document_id` FK; `notice_version`; `granted_at`; `withdrawn_at` null; `source` enum (`FORM`, `ADMIN`). Index `(customer_id, purpose)`.

**appointment** — `id`; `public_ref` text U (short human reference); `customer_id` FK; `staff_id` FK; `status` enum; `reply_by` timestamptz; `total_duration_minutes`; `estimate_min_paise` null; `estimate_max_paise` null; `scheduled_start_at` null; `scheduled_end_at` null; `decided_at` null; `decided_by_user_id` null; `decision_reason` null; `reschedule_of_id` FK null; `cancelled_by` enum null (`CUSTOMER`, `OWNER`, `SYSTEM`); `cancel_reason` null; `contact_verified_at` null; `consultation` jsonb null; `idempotency_key` text U; `version` int. Indexes `(status, reply_by)` (expiry job), `(customer_id, created_at)`, `(scheduled_start_at)`.

**appointment_service** — `appointment_id` FK; `position`; `service_id` FK; **snapshots:** `name`, `price_type`, `price_min_paise`, `price_max_paise`, `duration_minutes`, `buffer_minutes`. PK `(appointment_id, position)`.

**appointment_preference** — `appointment_id` FK; `rank` smallint CK 1–3; `start_at`. PK `(appointment_id, rank)`.

**counter_offer** — `id`; `appointment_id` FK; `start_at`; `end_at`; `status` enum (`OFFERED`, `ACCEPTED`, `DECLINED`, `EXPIRED`); `expires_at`. Index `(appointment_id, status)`.

**manage_token** — `id`; `appointment_id` FK; `token_hash` U (store a hash, never the token); `expires_at`; `last_used_at` null; `revoked_at` null.

## R1 — content and media

**media_asset** — `id`; `provider`; `provider_ref`; `kind` enum (`PUBLIC_IMAGE`, `PRIVATE_REFERENCE`); `alt_text` null (required before public use); `mime`; `bytes`; `width`; `height`; `appointment_id` FK null (for private references); `delete_after` timestamptz null (retention). Index `(kind, delete_after)`.

**portfolio_item** — `id`; `slug` U; `title`; `description`; `style_tags` text[]; `hair_type_tags` text[]; `service_id` FK null; `shows_client` bool; `consent_record_id` FK null; `is_visible`; `sort_order`. **CK** `is_visible AND shows_client ⇒ consent_record_id not null` (invariant 5).

**portfolio_item_media** — `portfolio_item_id` FK; `media_asset_id` FK; `position`; `role` enum (`MAIN`, `BEFORE`, `AFTER`). PK `(portfolio_item_id, media_asset_id)`.

**policy_document** — `id`; `slug`; `title`; `body`; `version` int; `effective_at`; `is_current`. U `(slug, version)`; partial U `(slug) WHERE is_current`.

**faq** — `id`; `group`; `question`; `answer`; `sort_order`; `is_visible`. **testimonial** — `id`; `quote`; `attribution`; `consent_record_id` FK **not null**; `is_visible`.

## R1 — identity, audit, platform

**user**, **session**, **credential** — shaped by the auth library chosen in [ADR-0007](../05-architecture/adr/0007-authentication-strategy.md); must support passkey and TOTP, session revocation and idle/absolute expiry.

**audit_log** — `id`; `actor_user_id` null (null = system); `action`; `entity_type`; `entity_id`; `before` jsonb; `after` jsonb; `correlation_id`; `at`. Insert-only for the app role. Index `(entity_type, entity_id, at)`.

**outbox_event** — `id`; `type`; `aggregate_id`; `payload` jsonb; `status` enum (`PENDING`, `PROCESSING`, `DONE`, `FAILED`); `attempts`; `next_attempt_at`; `locked_at`; `dedupe_key` U. Index `(status, next_attempt_at)`.

**notification** — `id`; `outbox_event_id` FK; `channel`; `template`; `recipient`; `status`; `provider_message_id`; `error`; `sent_at`.

**idempotency_key** — `key`; `scope`; `request_hash`; `result_ref`; `expires_at`. PK `(scope, key)`. **rate_limit_bucket** — `key` PK; `tokens`; `refilled_at`. **webhook_event** — `provider`; `event_id`; `received_at`; `processed_at`. PK `(provider, event_id)`. **job_run** — `job`; `started_at`; `finished_at`; `status`; `details`.

## Implementation notes (Slice 2, part 1, 2026-12-25)

- **Built** (migrations `20261225100000_appointment_request` and `20261225100100_appointment_request_checks`): `customer`, `appointment`, `appointment_service`, `appointment_preference`, `manage_token` and `outbox_event`; the enums `appointment_status` (all nine states) and `outbox_event_status`; the `citext` extension for `customer.email`; and the foreign key from `schedule_entry.appointment_id`. Every CHECK is named `<table>_<what>_check` and is asserted by name in `appointment-request.integration.test.ts`.
- **Still to come with later slices:** the owner's decision columns on `appointment` (`decided_at`, `decided_by_user_id`, `decision_reason`, the scheduled times, the cancel and reschedule fields), `consultation`, `consent_record`, `reference_image`, `notification`, `audit_event` and the generic `idempotency_key` table. Submission idempotency uses the unique `appointment.idempotency_key` instead.
- **Choices the design left open:** `appointment.total_duration_minutes` is the booking length, durations plus one buffer per service (BR-BKG-011), because that is the length the availability engine and the later schedule entry use; the design's `reply_by` is the deadline that the requirements call `expires_at`. Child rows of an appointment (`appointment_service`, `appointment_preference`, `manage_token`) are deleted with it (`ON DELETE CASCADE`); every other reference is `RESTRICT`. `manage_token.token_hash` can only hold 64 lower-case hex characters, so a raw token cannot be stored by mistake.
- **Part 3 added** (migrations `20261226100000_request_hash_and_rate_limit` and `20261226100100_request_hash_and_rate_limit_checks`): `appointment.request_hash`, the SHA-256 of the normalised form, so that a repeated idempotency key with a different form is a conflict (api-conventions.md); and `rate_limit_bucket` (`key` primary key, `tokens` double precision, `refilled_at`, indexed for cleanup), a token bucket whose keys hold a hash of the subject, never an address, an e-mail or a token.

## R2 — commerce (summary; finalised at R2 start)

**product** — `id`; `slug` U; `category`; `name`; `description`; `ingredients`; `usage`; `hair_type_tags`; `declarations` jsonb (mandatory product information); `is_visible`.
**product_variant** — `id`; `product_id` FK; `sku` U; `name`; `mrp_paise`; `price_paise` **CK `price_paise ≤ mrp_paise`**; `is_active`.
**stock_batch** — `id`; `variant_id` FK; `batch_code`; `expiry_date` date null; `quantity_on_hand` int **CK ≥ 0**.
**stock_reservation** — `id`; `variant_id`; `order_id`; `quantity`; `expires_at`; `status`.
**customer_order** — `id`; `order_number` U; `customer_id`; `status` enum; `subtotal_paise`; `shipping_paise`; `total_paise`; `currency`; `ship_to` jsonb snapshot; `idempotency_key` U; `access_token_hash` U.
**order_item** — `order_id`; `position`; `variant_id`; **snapshots:** `name`, `sku`, `unit_price_paise`, `tax_rate_bp`, `tax_paise`, `batch_id` null, `quantity`; `appointment_id` null (pickup with an appointment).
**payment** — `id`; `order_id`; `provider`; `provider_order_id` U; `provider_payment_id` U null; `status`; `amount_paise`; `method`. **refund** — `id`; `payment_id`; `amount_paise`; `reason`; `status`; `provider_refund_id` U. **shipment** — `order_id`; `carrier`; `tracking_ref`; `shipped_at`; `delivered_at`. **return_request**, **address** as needed.
