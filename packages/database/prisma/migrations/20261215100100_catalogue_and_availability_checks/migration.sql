-- Custom SQL: CHECK constraints that schema.prisma cannot model (docs/06-database/database-schema.md,
-- docs/06-database/data-integrity-and-migrations.md §1). Every constraint expression below evaluates to
-- TRUE or FALSE for any row, never NULL: a NULL result would let an invalid row through a CHECK.

-- business_profile: one row, sane scheduling settings.
-- The IANA time zone name itself is validated by the application (Temporal rejects unknown names).
ALTER TABLE "business_profile"
  ADD CONSTRAINT "business_profile_singleton_check" CHECK ("id" = 1),
  ADD CONSTRAINT "business_profile_timezone_check" CHECK (btrim("timezone") <> ''),
  ADD CONSTRAINT "business_profile_min_notice_check" CHECK ("min_notice_minutes" >= 0),
  ADD CONSTRAINT "business_profile_horizon_check" CHECK ("booking_horizon_days" >= 0),
  ADD CONSTRAINT "business_profile_granularity_check" CHECK ("slot_granularity_minutes" > 0),
  ADD CONSTRAINT "business_profile_daily_cap_check" CHECK ("daily_cap" IS NULL OR "daily_cap" > 0);

-- service: positive duration, non-negative buffer, and price fields that match price_type
-- (data-model invariant 4): FIXED min = max; FROM min only; RANGE min <= max; CONSULTATION neither.
ALTER TABLE "service"
  ADD CONSTRAINT "service_duration_minutes_check" CHECK ("duration_minutes" > 0),
  ADD CONSTRAINT "service_buffer_minutes_check" CHECK ("buffer_minutes" >= 0),
  ADD CONSTRAINT "service_price_consistency_check" CHECK (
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

-- availability_rule: weekday 0 (Sunday) to 6 (Saturday), a window that ends after it starts,
-- and a validity range that does not end before it starts.
ALTER TABLE "availability_rule"
  ADD CONSTRAINT "availability_rule_weekday_check" CHECK ("weekday" BETWEEN 0 AND 6),
  ADD CONSTRAINT "availability_rule_time_order_check" CHECK ("end_local" > "start_local"),
  ADD CONSTRAINT "availability_rule_validity_check" CHECK ("valid_from" IS NULL OR "valid_to" IS NULL OR "valid_to" >= "valid_from");

-- availability_exception: CLOSED may omit both times (whole day closed); every other row, and every
-- row that has times, needs both times with the end after the start. EXTRA_HOURS therefore needs times.
ALTER TABLE "availability_exception"
  ADD CONSTRAINT "availability_exception_times_check" CHECK (
    ("kind" = 'CLOSED' AND "start_local" IS NULL AND "end_local" IS NULL)
    OR ("start_local" IS NOT NULL AND "end_local" IS NOT NULL AND "end_local" > "start_local")
  );
