-- Slice 2, part 3: a fingerprint of the form on each request (so a repeated idempotency key with a different
-- payload can be told from a replay) and the rate-limit buckets. Written by hand in Prisma's output style;
-- CI's drift check is the real test (KI-20). The new column is NOT NULL: no request exists yet in any
-- database, because nothing has called the use case.

-- AlterTable
ALTER TABLE "appointment" ADD COLUMN     "request_hash" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "rate_limit_bucket" (
    "key" TEXT NOT NULL,
    "tokens" DOUBLE PRECISION NOT NULL,
    "refilled_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "rate_limit_bucket_pkey" PRIMARY KEY ("key")
);

-- CreateIndex
CREATE INDEX "rate_limit_bucket_refilled_at_idx" ON "rate_limit_bucket"("refilled_at");
