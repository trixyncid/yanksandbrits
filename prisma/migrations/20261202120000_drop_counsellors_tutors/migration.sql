-- Counsellors and tutors are no longer used: no public profiles, no lead assignment.
-- Irreversible: deletes every counsellor and tutor row and each lead's assignment fields. Back up first.

-- DropForeignKey
ALTER TABLE "lead" DROP CONSTRAINT "lead_counsellorId_fkey";

-- DropForeignKey
ALTER TABLE "lead" DROP CONSTRAINT "lead_assignedById_fkey";

-- DropIndex
DROP INDEX "lead_counsellorId_createdAt_idx";

-- AlterTable
ALTER TABLE "lead" DROP COLUMN "assignedAt",
DROP COLUMN "assignedById",
DROP COLUMN "counsellorId",
DROP COLUMN "notifiedAt",
DROP COLUMN "notifyError";

-- DropTable
DROP TABLE "counsellor";

-- DropTable
DROP TABLE "tutor";
