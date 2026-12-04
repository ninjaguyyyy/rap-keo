export const TEAM_DETAIL_TAB_VALUES = [
  "overview",
  "table",
  "squad",
  "matches",
] as const;

export type TeamDetailTab = (typeof TEAM_DETAIL_TAB_VALUES)[number];

export const TEAM_DETAIL_TABS: ReadonlyArray<{
  id: TeamDetailTab;
  label: string;
}> = [
  { id: "overview", label: "Tổng quan" },
  { id: "table", label: "BXH cầu thủ" },
  { id: "squad", label: "Đội hình" },
  { id: "matches", label: "Trận đấu" },
];

export function normalizeTeamDetailTab(
  value: string | string[] | undefined,
): TeamDetailTab {
  const candidate = Array.isArray(value) ? value[0] : value;

  return TEAM_DETAIL_TAB_VALUES.includes(candidate as TeamDetailTab)
    ? (candidate as TeamDetailTab)
    : "overview";
}

export function buildTeamDetailTabHref(
  pathname: string,
  currentSearchParams: string,
  tab: TeamDetailTab,
): string {
  const searchParams = new URLSearchParams(currentSearchParams);

  if (tab === "overview") {
    searchParams.delete("tab");
  } else {
    searchParams.set("tab", tab);
  }

  const query = searchParams.toString();
  return query ? `${pathname}?${query}` : pathname;
}
