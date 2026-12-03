-- Program duration is no longer shown or edited anywhere.
-- Irreversible: deletes every program's stored duration. Back up first.

-- AlterTable
ALTER TABLE "program" DROP COLUMN "duration";
