-- Custom SQL: CHECK constraints for the Slice 2 tables that schema.prisma cannot model
-- (docs/06-database/database-schema.md, docs/06-database/data-integrity-and-migrations.md section 1).
-- Every expression below evaluates to TRUE or FALSE for any row, never NULL: a NULL result would let an
-- invalid row through a CHECK. They are the last line of defence; the application validates first.

-- customer: a name, a plausible address, an E.164 number. The e-mail pattern is deliberately loose
-- (the application does the real validation); it stops blank, space-containing and @-less values.
ALTER TABLE "customer"
  ADD CONSTRAINT "customer_name_check" CHECK (btrim("name") <> ''),
  ADD CONSTRAINT "customer_email_check" CHECK (char_length("email") <= 254 AND "email"::text ~ '^[^@[:space:]]+@[^@[:space:]]+$'),
  ADD CONSTRAINT "customer_phone_e164_check" CHECK ("phone_e164" ~ '^\+[1-9][0-9]{6,14}$'),
  ADD CONSTRAINT "customer_seen_order_check" CHECK ("last_seen_at" >= "first_seen_at");

-- appointment: positive booking length, an estimate that is a range or a minimum or absent, a deadline in
-- the future of the row's creation, a version that starts at 1. total_duration_minutes is the booking
-- length (durations plus buffers, BR-BKG-011).
ALTER TABLE "appointment"
  ADD CONSTRAINT "appointment_public_ref_check" CHECK ("public_ref" ~ '^[A-Za-z0-9-]{4,32}$'),
  ADD CONSTRAINT "appointment_idempotency_key_check" CHECK (btrim("idempotency_key") <> '' AND char_length("idempotency_key") <= 128),
  ADD CONSTRAINT "appointment_total_duration_check" CHECK ("total_duration_minutes" > 0),
  ADD CONSTRAINT "appointment_estimate_check" CHECK (
    ("estimate_min_paise" IS NULL OR "estimate_min_paise" >= 0)
    AND ("estimate_max_paise" IS NULL OR ("estimate_min_paise" IS NOT NULL AND "estimate_max_paise" >= "estimate_min_paise"))
  ),
  ADD CONSTRAINT "appointment_reply_by_check" CHECK ("reply_by" > "created_at"),
  ADD CONSTRAINT "appointment_version_check" CHECK ("version" >= 1);

-- appointment_service: one to three lines (BR-BKG-011), and the snapshot obeys the same price rules as the
-- catalogue row it was copied from (see service_price_consistency_check).
ALTER TABLE "appointment_service"
  ADD CONSTRAINT "appointment_service_position_check" CHECK ("position" BETWEEN 1 AND 3),
  ADD CONSTRAINT "appointment_service_name_check" CHECK (btrim("name") <> ''),
  ADD CONSTRAINT "appointment_service_duration_check" CHECK ("duration_minutes" > 0),
  ADD CONSTRAINT "appointment_service_buffer_check" CHECK ("buffer_minutes" >= 0),
  ADD CONSTRAINT "appointment_service_price_consistency_check" CHECK (
    ("price_min_paise" IS NULL OR "price_min_paise" >= 0)
    AND ("price_max_paise" IS NULL OR "price_max_paise" >= 0)
    AND CASE "price_type"
      WHEN 'FIXED' THEN "price_min_paise" IS NOT NULL AND "price_max_paise" IS NOT NULL AND "price_max_paise" = "price_min_paise"
      WHEN 'FROM' THEN "price_min_paise" IS NOT NULL AND "price_max_paise" IS NULL
      WHEN 'RANGE' THEN "price_min_paise" IS NOT NULL AND "price_max_paise" IS NOT NULL AND "price_max_paise" >= "price_min_paise"
      WHEN 'CONSULTATION' THEN "price_min_paise" IS NULL AND "price_max_paise" IS NULL
      ELSE FALSE
    END
  );

-- appointment_preference: the preferred time and at most two alternates (FR-BKG-001).
ALTER TABLE "appointment_preference"
  ADD CONSTRAINT "appointment_preference_rank_check" CHECK ("rank" BETWEEN 1 AND 3);

-- manage_token: only a SHA-256 hash in lower-case hex can be stored (so a raw token cannot be saved by
-- mistake), and it must expire after it was created.
ALTER TABLE "manage_token"
  ADD CONSTRAINT "manage_token_hash_check" CHECK ("token_hash" ~ '^[0-9a-f]{64}$'),
  ADD CONSTRAINT "manage_token_expiry_check" CHECK ("expires_at" > "created_at");

-- outbox_event: a named type, a de-duplication key, a JSON object payload, a non-negative attempt count.
ALTER TABLE "outbox_event"
  ADD CONSTRAINT "outbox_event_type_check" CHECK (btrim("type") <> ''),
  ADD CONSTRAINT "outbox_event_dedupe_key_check" CHECK (btrim("dedupe_key") <> ''),
  ADD CONSTRAINT "outbox_event_payload_check" CHECK (jsonb_typeof("payload") = 'object'),
  ADD CONSTRAINT "outbox_event_attempts_check" CHECK ("attempts" >= 0);
