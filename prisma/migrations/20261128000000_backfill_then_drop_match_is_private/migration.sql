BEGIN;

-- Backfill bridge state: public reads remain compatible with prior application artifacts.
UPDATE "matches"
SET "is_private" = false
WHERE "is_private" = true;

-- Contraction step; execute only after bridge rollout and old-instance drain.
ALTER TABLE "matches"
DROP COLUMN "is_private";

COMMIT;
