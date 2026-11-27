import { areaLabels } from "./labels";

type MatchVenue = {
  field?: { name?: string | null } | null;
  area?: string | null;
};

export function resolveMatchVenueLabel(
  match: MatchVenue,
  fallback = "Chưa có sân",
): string {
  const canonicalName = match.field?.name?.trim();
  if (canonicalName) return canonicalName;

  const legacyArea = match.area?.trim();
  if (!legacyArea) return fallback;
  return areaLabels[legacyArea] ?? legacyArea;
}
