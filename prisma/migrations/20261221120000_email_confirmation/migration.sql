-- AlterTable
ALTER TABLE "Creator" ADD COLUMN "emailVerifiedAt" TIMESTAMP(3),
ADD COLUMN "verifySentAt" TIMESTAMP(3);

-- Accounts made before email confirmation existed count as confirmed, so nobody gets locked out.
UPDATE "Creator" SET "emailVerifiedAt" = "createdAt" WHERE "emailVerifiedAt" IS NULL;
