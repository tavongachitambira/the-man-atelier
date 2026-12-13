-- Custom migration (create-only workflow, reviewed by hand).
-- Prisma cannot express these constructs, so they live here and are asserted by
-- packages/database/test/schema.integration.test.ts and exercised by
-- packages/database/test/schedule-entry-overlap.integration.test.ts.
-- Design: docs/05-architecture/adr/0006-owner-approved-booking-model.md,
--         docs/06-database/database-schema.md (schedule_entry), docs/06-database/data-integrity-and-migrations.md.

-- btree_gist lets a GiST exclusion constraint combine equality on staff_id with range overlap.
-- It is a trusted extension, so the migrator role needs only CREATE on the database.
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- An entry must span a positive amount of time.
ALTER TABLE "schedule_entry"
  ADD CONSTRAINT "schedule_entry_end_after_start_check" CHECK ("end_at" > "start_at");

-- An appointment entry must point at its appointment.
-- Slice 0 note: the FOREIGN KEY schedule_entry.appointment_id -> appointment.id cannot exist yet because
-- the appointment table is created in Slice 2. The column and this CHECK exist now so the invariant is
-- enforced from day one; Slice 2's migration adds the foreign key. Nothing in Slice 0 writes appointment ids.
ALTER TABLE "schedule_entry"
  ADD CONSTRAINT "schedule_entry_appointment_requires_id_check"
  CHECK ("kind" <> 'APPOINTMENT' OR "appointment_id" IS NOT NULL);

-- Double-booking is impossible at the data layer: no two ACTIVE entries for one staff member may overlap.
-- Ranges are half-open ('[)'), so an entry that ends at 10:00 and one that starts at 10:00 do not conflict.
-- end_at already includes the service buffer. A violation is SQLSTATE 23P01 and maps to a Conflict result.
ALTER TABLE "schedule_entry"
  ADD CONSTRAINT "schedule_entry_no_overlap"
  EXCLUDE USING gist ("staff_id" WITH =, tstzrange("start_at", "end_at", '[)') WITH &&)
  WHERE ("status" = 'ACTIVE');
