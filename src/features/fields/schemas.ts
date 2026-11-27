import { z } from "zod";
import { normalizeFieldName } from "./normalize";

const existingVenueSchema = z.strictObject({
  kind: z.literal("existing"),
  existingFieldId: z.uuid("Chọn sân hợp lệ"),
});

const newVenueSchema = z.strictObject({
  kind: z.literal("new"),
  newFieldName: z
    .string()
    .trim()
    .min(1, "Nhập tên sân")
    .max(160, "Tên sân tối đa 160 ký tự"),
});

const noVenueSchema = z.strictObject({
  kind: z.literal("none"),
});

export const venueInputSchema = z.discriminatedUnion("kind", [
  existingVenueSchema,
  newVenueSchema,
  noVenueSchema,
]);

export const fieldSearchSchema = z.object({
  query: z
    .string()
    .trim()
    .min(1, "Nhập tên sân")
    .max(80, "Tên sân tối đa 80 ký tự")
    .refine((query) => normalizeFieldName(query).length > 0, "Nhập tên sân hợp lệ"),
});

export function parseVenueInput(formData: FormData) {
  const kind = formData.get("venueKind");
  if (kind === "existing") {
    return {
      kind,
      existingFieldId: formData.get("existingFieldId"),
    };
  }
  if (kind === "new") {
    return {
      kind,
      newFieldName: formData.get("newFieldName"),
    };
  }
  return { kind };
}
