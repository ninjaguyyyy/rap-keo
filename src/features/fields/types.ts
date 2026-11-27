import type { FieldStatus } from "@/generated/prisma/enums";

export type FieldOptionDto = {
  id: string;
  name: string;
  status: Extract<FieldStatus, "PENDING" | "VERIFIED">;
  address?: string;
};

export type VenueInput =
  | { kind: "existing"; existingFieldId: string }
  | { kind: "new"; newFieldName: string }
  | { kind: "none" };

export type ResolvedFieldSnapshot = {
  fieldId: string;
  name: string;
  locationWkt: string | null;
  status: Extract<FieldStatus, "PENDING" | "VERIFIED">;
};
