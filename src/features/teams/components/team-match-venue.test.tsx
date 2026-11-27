import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { TeamMatchItem } from "../queries";

vi.mock("server-only", () => ({}));
vi.mock("./create-team-match-dialog", () => ({
  CreateTeamMatchDialog: () => <button type="button">Tạo trận</button>,
}));

import { NextMatchCard, PreviousGamesCard } from "./team-match-cards";
import { TeamMatchesPanel } from "./team-matches-panel";

function teamMatch(overrides: Partial<TeamMatchItem> = {}): TeamMatchItem {
  return {
    id: "11111111-1111-4111-8111-111111111111",
    teamId: "22222222-2222-4222-8222-222222222222",
    matchType: "FIND_OPPONENT",
    status: "OPEN",
    fieldType: "F7",
    skillTiers: [],
    playTimes: [new Date("2026-11-24T12:00:00.000Z")],
    fieldId: "33333333-3333-4333-8333-333333333333",
    field: { id: "33333333-3333-4333-8333-333333333333", name: "Sân Canonical", address: null },
    area: "Sân Legacy",
    requests: [],
    opponentName: "FC Đối Thủ",
    sideAName: null,
    sideBName: null,
    homeScore: null,
    awayScore: null,
    isPrivate: true,
    ...overrides,
  } as TeamMatchItem;
}

describe("team Match venue consumers", () => {
  it("prefers canonical Field in the next-match card", () => {
    render(<NextMatchCard match={teamMatch()} teamName="FC Nhà" />);
    expect(screen.getByText("Sân Canonical")).toBeInTheDocument();
    expect(screen.queryByText("Sân Legacy")).not.toBeInTheDocument();
  });

  it("prefers canonical Field in previous-game rows", () => {
    render(<PreviousGamesCard matches={[teamMatch()]} />);
    expect(screen.getByText(/Sân Canonical/)).toBeInTheDocument();
    expect(screen.queryByText(/Sân Legacy/)).not.toBeInTheDocument();
  });

  it("prefers canonical Field in the team matches panel", () => {
    render(
      <TeamMatchesPanel
        teamId="22222222-2222-4222-8222-222222222222"
        teamName="FC Nhà"
        upcoming={[teamMatch()]}
        past={[]}
        canManage={false}
      />,
    );
    expect(screen.getByText("Sân Canonical")).toBeInTheDocument();
    expect(screen.queryByText("Sân Legacy")).not.toBeInTheDocument();
  });

  it("keeps the legacy fallback when no canonical Field exists", () => {
    render(
      <NextMatchCard
        match={teamMatch({ fieldId: null, field: null, area: "Sân Legacy" })}
        teamName="FC Nhà"
      />,
    );
    expect(screen.getByText("Sân Legacy")).toBeInTheDocument();
  });

  it.each([
    [2, 1, "W"],
    [1, 2, "L"],
    [1, 1, "D"],
  ] as const)("renders the %s-%s result as %s", (homeScore, awayScore, label) => {
    render(<PreviousGamesCard matches={[teamMatch({ homeScore, awayScore })]} />);
    expect(screen.getByText(label)).toBeInTheDocument();
  });

  it("prefers the accepted requester team as the opponent", () => {
    render(
      <NextMatchCard
        match={teamMatch({
          requests: [{
            requesterTeam: {
              id: "44444444-4444-4444-8444-444444444444",
              name: "FC Ghép Kèo",
              logoUrl: null,
            },
          }],
        })}
        teamName="FC Nhà"
      />,
    );
    expect(screen.getByText("FC Ghép Kèo")).toBeInTheDocument();
  });
});
