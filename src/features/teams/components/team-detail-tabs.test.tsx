import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { TeamDetail, TeamMatchItem } from "../queries";
import { normalizeTeamDetailTab } from "../team-detail-tabs";

const navigationMocks = vi.hoisted(() => ({
  push: vi.fn(),
  pathname: "/teams/team-1",
  search: "",
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: navigationMocks.push }),
  usePathname: () => navigationMocks.pathname,
  useSearchParams: () => new URLSearchParams(navigationMocks.search),
}));
vi.mock("./edit-team-dialog", () => ({ EditTeamDialog: () => null }));
vi.mock("./edit-team-social-links-dialog", () => ({ EditTeamSocialLinksDialog: () => null }));
vi.mock("./delete-team-button", () => ({ DeleteTeamButton: () => null }));
vi.mock("./member-list", () => ({ MemberList: () => null }));
vi.mock("./team-matches-panel", () => ({ TeamMatchesPanel: () => null }));
vi.mock("./team-player-standings-card", () => ({ TeamPlayerStandingsCard: () => null }));

import { TeamDetailTabs } from "./team-detail-tabs";

beforeEach(() => {
  navigationMocks.push.mockReset();
  navigationMocks.pathname = "/teams/team-1";
  navigationMocks.search = "";
});

const team: TeamDetail = {
  id: "team-1",
  name: "FC Nhà",
  ownerId: "owner-1",
  owner: { id: "owner-1", name: "Đội trưởng" },
  skillTier: "AVERAGE",
  primaryColor: "PURPLE_STORM",
  homeArea: null,
  logoUrl: "/home-logo.png",
  coverUrl: null,
  facebookUrl: null,
  tiktokUrl: null,
  createdAt: new Date("2026-01-01"),
  updatedAt: new Date("2026-01-01"),
};

function match(id: string, opponentLogo: string | null): TeamMatchItem {
  return {
    id,
    teamId: team.id,
    creatorId: team.ownerId,
    sourcePlatform: null,
    sourceExternalId: null,
    sourcePostUrl: null,
    sourcePosterName: null,
    sourcePhone: null,
    sourceTeamName: null,
    sourceTeamNameSource: null,
    sourcePostedAt: null,
    sourceScrapedAt: null,
    matchType: "FIND_OPPONENT",
    status: "OPEN",
    fieldType: "F7",
    skillTiers: [],
    playTimes: [new Date("2026-11-24T12:00:00.000Z")],
    fieldId: null,
    field: null,
    area: null,
    fieldAtCreationStatus: null,
    neededPlayers: null,
    note: null,
    requests: [{
      requesterTeam: { id: "opponent-1", name: "FC Khách", logoUrl: opponentLogo },
    }],
    homeScore: 2,
    awayScore: 1,
    goalEvents: null,
    opponentName: null,
    sideAName: null,
    sideBName: null,
    squadSeededAt: null,
    tournamentId: null,
    round: null,
    createdAt: new Date("2026-01-01"),
    updatedAt: new Date("2026-01-01"),
  };
}

function formImages() {
  const card = screen.getByText("Team Form").closest<HTMLElement>('[data-slot="card"]');
  if (!card) throw new Error("Team Form card not found");
  return Array.from(card.querySelectorAll("img"), (image) =>
    decodeURIComponent(image.getAttribute("src") ?? ""),
  );
}

function formLogoContainers() {
  const card = screen.getByText("Team Form").closest<HTMLElement>('[data-slot="card"]');
  if (!card) throw new Error("Team Form card not found");
  return Array.from(card.querySelectorAll("img"), (image) => image.parentElement);
}

function teamTabs(initialTab: "overview" | "table" | "squad" | "matches" = "overview") {
  return (
    <TeamDetailTabs
      team={team}
      canManage={false}
      nextMatch={null}
      matches={[]}
      upcoming={[]}
      members={[]}
      playerStandings={[]}
      initialTab={initialTab}
    />
  );
}

describe("Team detail tab URLs", () => {
  it("pushes a table tab URL without scrolling the page", async () => {
    const user = userEvent.setup();
    render(teamTabs());

    await user.click(screen.getByRole("tab", { name: "BXH cầu thủ" }));

    expect(navigationMocks.push).toHaveBeenCalledWith(
      "/teams/team-1?tab=table",
      { scroll: false },
    );
  });

  it("pushes squad and matches URLs and removes tab for overview", async () => {
    const user = userEvent.setup();
    const view = render(teamTabs());

    await user.click(screen.getByRole("tab", { name: "Đội hình" }));
    await user.click(screen.getByRole("tab", { name: "Trận đấu" }));
    expect(navigationMocks.push).toHaveBeenNthCalledWith(
      1,
      "/teams/team-1?tab=squad",
      { scroll: false },
    );
    expect(navigationMocks.push).toHaveBeenNthCalledWith(
      2,
      "/teams/team-1?tab=matches",
      { scroll: false },
    );

    navigationMocks.search = "tab=squad";
    view.rerender(teamTabs("squad"));
    await user.click(screen.getByRole("tab", { name: "Tổng quan" }));
    expect(navigationMocks.push).toHaveBeenLastCalledWith(
      "/teams/team-1",
      { scroll: false },
    );
  });

  it("preserves unrelated query parameters while changing tabs", async () => {
    const user = userEvent.setup();
    navigationMocks.search = "filter=live&page=2";
    render(teamTabs());

    await user.click(screen.getByRole("tab", { name: "Đội hình" }));

    expect(navigationMocks.push).toHaveBeenCalledWith(
      "/teams/team-1?filter=live&page=2&tab=squad",
      { scroll: false },
    );
  });

  it("does not navigate when the active tab is selected again", async () => {
    const user = userEvent.setup();
    navigationMocks.search = "tab=matches";
    render(teamTabs("matches"));

    await user.click(screen.getByRole("tab", { name: "Trận đấu" }));

    expect(navigationMocks.push).not.toHaveBeenCalled();
  });

  it("selects a valid initial tab and follows rerenders for Back and Forward", () => {
    const view = render(teamTabs("table"));
    expect(screen.getByRole("tab", { name: "BXH cầu thủ" })).toHaveAttribute(
      "aria-selected",
      "true",
    );

    navigationMocks.search = "tab=squad";
    view.rerender(teamTabs("squad"));
    expect(screen.getByRole("tab", { name: "Đội hình" })).toHaveAttribute(
      "aria-selected",
      "true",
    );

    navigationMocks.search = "tab=table";
    view.rerender(teamTabs("table"));
    expect(screen.getByRole("tab", { name: "BXH cầu thủ" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });

  it("normalizes missing, empty, and invalid tab inputs to overview", () => {
    expect(normalizeTeamDetailTab(undefined)).toBe("overview");
    expect(normalizeTeamDetailTab([])).toBe("overview");
    expect(normalizeTeamDetailTab("unknown")).toBe("overview");
    expect(normalizeTeamDetailTab(["table", "matches"])).toBe("table");
    expect(normalizeTeamDetailTab("squad")).toBe("squad");
  });
});

describe("Team Form logos", () => {
  it("uses the requested toggle background without shadows in either mode", async () => {
    const user = userEvent.setup();
    render(
      <TeamDetailTabs
        team={team}
        canManage={false}
        nextMatch={null}
        matches={[]}
        upcoming={[]}
        members={[]}
        playerStandings={[]}
      />,
    );

    const previous = screen.getByRole("button", { name: "Previous" });
    const upcoming = screen.getByRole("button", { name: "Upcoming" });
    expect(previous.parentElement).toHaveClass("rounded-[8px]", "bg-[#ebe5eb]");
    expect(previous).toHaveClass("bg-white");
    expect(previous).not.toHaveClass("shadow-sm");
    expect(upcoming).not.toHaveClass("shadow-sm");
    await user.click(upcoming);
    expect(upcoming).toHaveClass("bg-white");
    expect(previous).not.toHaveClass("shadow-sm");
    expect(upcoming).not.toHaveClass("shadow-sm");
  });

  it("uses each team's logo in previous and upcoming matches", async () => {
    const user = userEvent.setup();
    render(
      <TeamDetailTabs
        team={team}
        canManage={false}
        nextMatch={null}
        matches={[match("previous", "/previous-opponent.png")]}
        upcoming={[match("upcoming", "/upcoming-opponent.png")]}
        members={[]}
        playerStandings={[]}
      />,
    );

    expect(formImages()[0]).toContain("/home-logo.png");
    expect(formImages()[1]).toContain("/previous-opponent.png");
    expect(formLogoContainers()[0]).toHaveClass("h-8", "w-8");
    expect(formLogoContainers()[1]).toHaveClass("h-10", "w-10");
    expect(screen.getByText("2-1")).toHaveClass("mt-2", "h-[18px]", "rounded-b-[8px]", "text-[12px]");
    expect(screen.getByText("2-1")).not.toHaveClass("rounded-full");

    await user.click(screen.getByRole("button", { name: "Upcoming" }));
    expect(formImages()[0]).toContain("/home-logo.png");
    expect(formImages()[1]).toContain("/upcoming-opponent.png");
    expect(formLogoContainers()[0]).toHaveClass("h-8", "w-8");
    expect(formLogoContainers()[1]).toHaveClass("h-10", "w-10");
  });

  it("uses the chosen default for teams without logos, including a missing opponent", async () => {
    const user = userEvent.setup();
    const unknownOpponent = { ...match("upcoming", null), requests: [] };
    render(
      <TeamDetailTabs
        team={{ ...team, logoUrl: null }}
        canManage={false}
        nextMatch={null}
        matches={[match("previous", null)]}
        upcoming={[unknownOpponent]}
        members={[]}
        playerStandings={[]}
      />,
    );

    expect(formImages()).toHaveLength(2);
    expect(formImages().every((source) => source.includes("/logo-with-background.png"))).toBe(true);
    await user.click(screen.getByRole("button", { name: "Upcoming" }));
    expect(formImages()).toHaveLength(2);
    expect(formImages().every((source) => source.includes("/logo-with-background.png"))).toBe(true);
    expect(within(screen.getByText("Team Form").closest('[data-slot="card"]')!).getByText("Đội khách")).toBeInTheDocument();
  });

  it("shows full opponent names and labels internal matches in both modes", async () => {
    const user = userEvent.setup();
    const manualMatch = {
      ...match("manual", null),
      requests: [],
      opponentName: "Câu lạc bộ Bóng đá Sấm Sét",
    };
    const internalMatch = { ...match("internal", "/unused-logo.png"), matchType: "INTERNAL" as const };
    render(
      <TeamDetailTabs
        team={team}
        canManage={false}
        nextMatch={null}
        matches={[match("accepted", "/opponent.png"), manualMatch, internalMatch]}
        upcoming={[internalMatch, manualMatch]}
        members={[]}
        playerStandings={[]}
      />,
    );

    const card = screen.getByText("Team Form").closest<HTMLElement>('[data-slot="card"]');
    if (!card) throw new Error("Team Form card not found");
    const form = within(card);
    expect(form.getByText("FC Khách")).toHaveClass(
      "text-[10px]", "text-[#7d5980]", "font-medium", "tracking-[-0.2px]",
    );
    expect(form.getByText("Câu lạc bộ Bóng đá Sấm Sét")).toBeInTheDocument();
    expect(form.getByText("Nội Bộ")).toBeInTheDocument();
    const internalCard = form.getByText("Nội Bộ").closest("article");
    if (!internalCard) throw new Error("Internal match card not found");
    const internalLogo = internalCard.querySelector("img");
    expect(decodeURIComponent(internalLogo?.getAttribute("src") ?? "")).toContain("/logo-with-background.png");
    expect(form.queryByText(/ \(H\)$/)).not.toBeInTheDocument();

    await user.click(form.getByRole("button", { name: "Upcoming" }));
    expect(form.getByText("Nội Bộ")).toBeInTheDocument();
    expect(form.getByText("Câu lạc bộ Bóng đá Sấm Sét")).toBeInTheDocument();
  });

  it("shows the earliest match date in Vietnam time and handles missing dates", async () => {
    const user = userEvent.setup();
    const previous = {
      ...match("previous-date", null),
      playTimes: [
        new Date("2026-01-03T02:00:00.000Z"),
        new Date("2026-01-01T18:00:00.000Z"),
      ],
      homeScore: null,
      awayScore: null,
    };
    const upcoming = {
      ...match("upcoming-date", null),
      playTimes: [new Date("2026-12-31T18:00:00.000Z")],
    };
    const noDate = { ...match("no-date", null), playTimes: [] };
    render(
      <TeamDetailTabs
        team={team}
        canManage={false}
        nextMatch={null}
        matches={[previous, noDate]}
        upcoming={[upcoming]}
        members={[]}
        playerStandings={[]}
      />,
    );

    expect(screen.getByText("02/01")).toHaveClass("text-[10px]");
    expect(screen.getByText("01:00")).toBeInTheDocument();
    expect(screen.getByText("01:00")).toHaveClass("mt-2", "h-[18px]", "rounded-b-[8px]", "text-[12px]");
    expect(screen.getByText("--/--")).toBeInTheDocument();
    expect(screen.queryByText(/MW \d+/)).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Upcoming" }));
    expect(screen.getByText("01/01")).toBeInTheDocument();
    expect(screen.queryByText("02/01")).not.toBeInTheDocument();
  });

  it("uses five columns and orders the five closest matches chronologically", async () => {
    const user = userEvent.setup();
    function datedMatch(id: string, day: number): TeamMatchItem {
      return {
        ...match(id, null),
        playTimes: [new Date(Date.UTC(2026, 10, day, 12))],
      };
    }

    render(
      <TeamDetailTabs
        team={team}
        canManage={false}
        nextMatch={null}
        matches={[6, 5, 4, 3, 2, 1].map((day) => datedMatch(`past-${day}`, day))}
        upcoming={[7, 8, 9, 10, 11, 12].map((day) => datedMatch(`future-${day}`, day))}
        members={[]}
        playerStandings={[]}
      />,
    );

    const card = screen.getByText("Team Form").closest<HTMLElement>('[data-slot="card"]');
    if (!card) throw new Error("Team Form card not found");
    const dates = () => Array.from(card.querySelectorAll("article p:first-child"), (item) => item.textContent);
    const grid = card.querySelector("article")?.parentElement;
    expect(grid).toHaveClass("grid", "grid-cols-5");
    expect(within(card).queryAllByTestId("team-form-empty-slot")).toHaveLength(0);
    expect(dates()).toEqual(["02/11", "03/11", "04/11", "05/11", "06/11"]);
    await user.click(within(card).getByRole("button", { name: "Upcoming" }));
    expect(dates()).toEqual(["07/11", "08/11", "09/11", "10/11", "11/11"]);
  });

  it("fills empty columns to the left of matches in either mode", async () => {
    const user = userEvent.setup();
    render(
      <TeamDetailTabs
        team={team}
        canManage={false}
        nextMatch={null}
        matches={[match("previous-1", null), match("previous-2", null)]}
        upcoming={[match("upcoming-1", null)]}
        members={[]}
        playerStandings={[]}
      />,
    );

    const card = screen.getByText("Team Form").closest<HTMLElement>('[data-slot="card"]');
    if (!card) throw new Error("Team Form card not found");
    const form = within(card);
    const grid = card.querySelector("article")?.parentElement;
    expect(grid?.children).toHaveLength(5);
    expect(form.getAllByTestId("team-form-empty-slot")).toHaveLength(3);
    expect(form.getAllByTestId("team-form-empty-slot")[0].lastElementChild).toHaveClass("mt-3", "h-[18px]", "rounded-b-[8px]");
    expect(grid?.firstElementChild).toHaveAttribute("aria-hidden", "true");
    expect(grid?.children[3]?.tagName).toBe("ARTICLE");
    await user.click(within(card).getByRole("button", { name: "Upcoming" }));
    expect(grid?.children).toHaveLength(5);
    expect(form.getAllByTestId("team-form-empty-slot")).toHaveLength(4);
    expect(grid?.children[4]?.tagName).toBe("ARTICLE");
  });

  it("keeps the existing empty message without placeholder slots when there are no matches", async () => {
    const user = userEvent.setup();
    render(
      <TeamDetailTabs
        team={team}
        canManage={false}
        nextMatch={null}
        matches={[]}
        upcoming={[]}
        members={[]}
        playerStandings={[]}
      />,
    );

    expect(screen.getByText("Chưa có dữ liệu trận cho mục này.")).toBeInTheDocument();
    expect(screen.queryAllByTestId("team-form-empty-slot")).toHaveLength(0);
    await user.click(screen.getByRole("button", { name: "Upcoming" }));
    expect(screen.getByText("Chưa có dữ liệu trận cho mục này.")).toBeInTheDocument();
    expect(screen.queryAllByTestId("team-form-empty-slot")).toHaveLength(0);
  });
});
