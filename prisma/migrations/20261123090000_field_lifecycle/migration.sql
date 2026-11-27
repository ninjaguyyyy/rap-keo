-- U1: make canonical Field identity explicit while keeping the rollout additive.
CREATE EXTENSION IF NOT EXISTS "unaccent";
CREATE TYPE "FieldStatus" AS ENUM ('PENDING', 'VERIFIED', 'HIDDEN');

ALTER TABLE "fields"
  ADD COLUMN "normalized_name" TEXT,
  ADD COLUMN "status" "FieldStatus" NOT NULL DEFAULT 'PENDING',
  ALTER COLUMN "address" DROP NOT NULL,
  ALTER COLUMN "location" DROP NOT NULL;

ALTER TABLE "matches"
  ADD COLUMN "field_at_creation_status" "FieldStatus";

CREATE FUNCTION pg_temp.u1_normalize_field_name(input text)
RETURNS text
LANGUAGE sql
IMMUTABLE
PARALLEL SAFE
AS $$
  SELECT NULLIF(
    btrim(
      regexp_replace(
        regexp_replace(
          lower(
            translate(
              input,
              'ÀÁÂÃÄÅĀĂĄẠẢẤẦẨẪẬẮẰẲẴẶÇĆČĎĐÈÉÊËĒĖĘẸẺẼẾỀỂỄỆÌÍÎÏĪĨĮỊỈĹĽŁÑŃÒÓÔÕÖŌŐỌỎỐỒỔỖỘỚỜỞỠỢŘŚŠȘŤÙÚÛÜŪŮŰỤỦỨỪỬỮỰÝŸỲỴỶỸŹŻŽàáâãäåāăąạảấầẩẫậắằẳẵặçćčďđèéêëēėęẹẻẽếềểễệìíîïīĩįịỉĺľłñńòóôõöōőọỏốồổỗộớờởỡợřśšșťùúûüūůűụủứừửữựýÿỳỵỷỹźżž',
              'AAAAAAAAAAAAAAACCDDEEEEEEEEEEEEEEEEIIIIIIIIIIILLLNNOOOOOOOOOOOOOOOOORSSSTUUUUUUUUUUUUUYYYYYYYZZZaaaaaaaaaaaaaaacccddeeeeeeeeeeeeeeeeeiiiiiiiiiiilllnnoooooooooooooooooorrssstuuuuuuuuuuuuuyyyyyyyzzz'
            )
          ),
          '[^a-z0-9]+',
          ' ',
          'g'
        ),
        '\s+',
        ' ',
        'g'
      )
    ),
    ''
  )
$$;

DO $$
DECLARE
  incomplete_record record;
  collision_record record;
BEGIN
  SELECT f.id, f.name, pg_temp.u1_normalize_field_name(f.name) AS normalized_name
  INTO incomplete_record
  FROM "fields" AS f
  WHERE btrim(coalesce(f.name, '')) = ''
     OR pg_temp.u1_normalize_field_name(f.name) IS NULL
     OR btrim(coalesce(f.address, '')) = ''
     OR f.location IS NULL
     OR ST_GeometryType(f.location::geometry) <> 'ST_Point'
     OR coalesce(cardinality(f.field_types), 0) = 0
  ORDER BY f.id
  LIMIT 1;

  IF FOUND THEN
    RAISE EXCEPTION 'U1_FIELD_INCOMPLETE: field % is incomplete for legacy VERIFIED migration', incomplete_record.id;
  END IF;

  SELECT normalized_name, count(*) AS field_count
  INTO collision_record
  FROM (
    SELECT pg_temp.u1_normalize_field_name(name) AS normalized_name
    FROM "fields"
  ) AS normalized_fields
  GROUP BY normalized_name
  HAVING count(*) > 1
  ORDER BY normalized_name
  LIMIT 1;

  IF FOUND THEN
    RAISE EXCEPTION 'U1_FIELD_COLLISION: normalized name % is shared by % fields', collision_record.normalized_name, collision_record.field_count;
  END IF;
END
$$;

UPDATE "fields"
SET "normalized_name" = pg_temp.u1_normalize_field_name("name"),
    "status" = 'VERIFIED';

ALTER TABLE "fields"
  ALTER COLUMN "normalized_name" SET NOT NULL;

CREATE UNIQUE INDEX "fields_normalized_name_key"
  ON "fields"("normalized_name");

CREATE INDEX "fields_normalized_name_pattern_idx"
  ON "fields"("normalized_name" varchar_pattern_ops);
