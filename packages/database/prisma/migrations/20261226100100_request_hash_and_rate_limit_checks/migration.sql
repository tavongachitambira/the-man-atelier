-- Custom SQL: CHECK constraints for the Slice 2 part 3 columns and table. Each expression is TRUE or FALSE
-- for any row, never NULL.

-- appointment: only a SHA-256 in lower-case hex, so nothing else (a name, an address) can be stored here.
ALTER TABLE "appointment"
  ADD CONSTRAINT "appointment_request_hash_check" CHECK ("request_hash" ~ '^[0-9a-f]{64}$');

-- rate_limit_bucket: a named key of sensible length, and a token count that is a finite number from zero up
-- (in PostgreSQL NaN sorts above Infinity, so "< Infinity" also rules NaN out).
ALTER TABLE "rate_limit_bucket"
  ADD CONSTRAINT "rate_limit_bucket_key_check" CHECK (btrim("key") <> '' AND char_length("key") <= 200),
  ADD CONSTRAINT "rate_limit_bucket_tokens_check" CHECK ("tokens" >= 0 AND "tokens" < 'Infinity'::float8);
