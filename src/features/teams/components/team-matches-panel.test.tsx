import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { TeamMatchItem } from "../queries";

vi.mock("server-only", () => ({}));
vi.mock("./create-team-match-dialog", () => ({
  CreateTeamMatchDialog: () => <button type="button">Tạo trận</button>,
}));

import { TeamMatchesPanel } from "./team-matches-panel";

const TEAM_ID = "22222222-2222-4222-8222-222222222222";

function teamMatch(overrides: Partial<TeamMatchItem> = {}): TeamMatchItem {
  return {
    id: "11111111-1111-4111-8111-111111111111",
    teamId: TEAM_ID,
    matchType: "FIND_OPPONENT",
    status: "OPEN",
    fieldType: "F7",
    skillTiers: [],
    playTimes: [new Date("2026-11-24T12:00:00.000Z")],
    fieldId: "33333333-3333-4333-8333-333333333333",
    field: {
      id: "33333333-3333-4333-8333-333333333333",
      name: "Sân Canonical",
      address: null,
    },
    area: "Sân Legacy",
    requests: [],
    opponentName: "FC Đối Thủ",
    sideAName: null,
    sideBName: null,
    homeScore: null,
    awayScore: null,
    ...overrides,
  } as TeamMatchItem;
}

function renderPanel({
  upcoming = [],
  past = [],
  canManage = false,
  teamName = "FC Nhà",
}: {
  upcoming?: TeamMatchItem[];
  past?: TeamMatchItem[];
  canManage?: boolean;
  teamName?: string;
} = {}) {
  return render(
    <TeamMatchesPanel
      teamId={TEAM_ID}
      teamName={teamName}
      upcoming={upcoming}
      past={past}
      canManage={canManage}
    />,
  );
}

describe("TeamMatchesPanel", () => {
  it("shows upcoming teams and the not-yet-played matchup", () => {
    renderPanel({
      upcoming: [
        teamMatch({
          requests: [{
            requesterTeam: {
              id: "44444444-4444-4444-8444-444444444444",
              name: "FC Đã Ghép",
              logoUrl: null,
            },
          }],
        }),
      ],
    });

    expect(screen.getByRole("heading", { name: "Sắp tới" })).toBeInTheDocument();
    expect(screen.getByText("FC Nhà")).toBeInTheDocument();
    expect(screen.getByText("FC Đã Ghép")).toBeInTheDocument();
    expect(screen.getByText("VS")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Đã đá" })).toBeInTheDocument();
  });

  it("shows a past match score and the team's result", () => {
    renderPanel({
      past: [teamMatch({ homeScore: 3, awayScore: 1, status: "COMPLETED" })],
    });

    expect(
      screen.getByText(
        (_, element) =>
          element?.tagName === "SPAN" &&
          element.textContent?.replace(/\s/g, "") === "3-1",
      ),
    ).toBeInTheDocument();
    expect(screen.getByText("Thắng")).toBeInTheDocument();
  });

  it("keeps internal side labels and does not assign the team a result", () => {
    renderPanel({
      upcoming: [
        teamMatch({
          matchType: "INTERNAL",
          sideAName: "Bên A",
          sideBName: "Bên B",
          homeScore: 4,
          awayScore: 2,
        }),
      ],
    });

    expect(screen.getByText("Bên A")).toBeInTheDocument();
    expect(screen.getByText("Bên B")).toBeInTheDocument();
    expect(screen.getByText("Nội bộ")).toBeInTheDocument();
    expect(screen.queryByText("Thắng")).not.toBeInTheDocument();
    expect(screen.queryByText("Thua")).not.toBeInTheDocument();
  });

  it("shows canonical venue, field type, and kickoff time", () => {
    renderPanel({ upcoming: [teamMatch()] });

    expect(screen.getByText("Sân Canonical")).toBeInTheDocument();
    expect(screen.queryByText("Sân Legacy")).not.toBeInTheDocument();
    expect(screen.getByText("Sân 7")).toBeInTheDocument();
    expect(screen.getByText(/19:00/)).toBeInTheDocument();
  });

  it("links each match card to its detail page with a stable test id", () => {
    renderPanel({ upcoming: [teamMatch()] });

    const matchLink = screen.getByTestId("team-match-link");
    expect(matchLink).toHaveAttribute(
      "href",
      "/matches/11111111-1111-4111-8111-111111111111",
    );
    expect(matchLink).toHaveAccessibleName("Xem chi tiết trận FC Nhà - FC Đối Thủ");
  });

  it("shows creation only to managers and preserves empty-state messages", () => {
    const { unmount } = renderPanel({ canManage: true });

    expect(screen.getByRole("button", { name: "Tạo trận" })).toBeInTheDocument();
    expect(screen.getByText("Chưa có trận sắp tới")).toBeInTheDocument();
    expect(screen.getByText("Chưa có trận nào đã đá")).toBeInTheDocument();
    unmount();

    renderPanel();
    expect(screen.queryByRole("button", { name: "Tạo trận" })).not.toBeInTheDocument();
    expect(screen.getByText("Chưa có trận nào")).toBeInTheDocument();
  });

  it("keeps long team names in the responsive matchup without horizontal overflow", () => {
    const longHomeName = "FC Nhà Có Tên Rất Dài Vượt Qua Chiều Rộng Màn Hình Điện Thoại";
    const longAwayName = "Đội Khách Với Tên Dài Không Kém Và Cần Được Cắt Gọn";
    renderPanel({
      upcoming: [teamMatch({ opponentName: longAwayName })],
      teamName: longHomeName,
    });

    const matchLink = screen.getByTestId("team-match-link");
    const nameElements = within(matchLink).getAllByText((_, element) =>
      element?.tagName === "SPAN" &&
      (element.textContent === longHomeName || element.textContent === longAwayName),
    );

    expect(nameElements).toHaveLength(2);
    for (const nameElement of nameElements) {
      expect(nameElement).toHaveClass("truncate");
      expect(nameElement.parentElement).toHaveClass("min-w-0");
    }

    const matchup = matchLink.querySelector(".grid");
    expect(matchup).toHaveClass("grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]");
    expect(matchup).toHaveClass("min-w-0");
  });
});
