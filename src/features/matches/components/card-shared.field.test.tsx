import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { MatchListItem } from "../queries";
import { AreaLine } from "./card-shared";
import { BroadcastCard } from "./broadcast-card";

function match(overrides: Partial<MatchListItem> = {}): MatchListItem {
  return {
    id: "11111111-1111-4111-8111-111111111111",
    matchType: "FIND_OPPONENT",
    status: "OPEN",
    fieldType: "F7",
    skillTiers: ["AVERAGE"],
    playTimes: [new Date("2026-11-24T12:00:00.000Z")],
    fieldId: "22222222-2222-4222-8222-222222222222",
    field: { id: "22222222-2222-4222-8222-222222222222", name: "Sân Canonical", address: null },
    area: "Sân Legacy",
    requests: [],
    creator: { id: "33333333-3333-4333-8333-333333333333", name: "User" },
    team: null,
    neededPlayers: null,
    note: null,
    opponentName: null,
    sideAName: null,
    sideBName: null,
    sourceTeamName: null,
    sourcePhone: null,
    sourcePostUrl: null,
    ...overrides,
  } as MatchListItem;
}

describe("public Match venue consumers", () => {
  it("renders canonical Field name and no duplicated legacy venue", () => {
    render(<AreaLine match={match()} />);
    expect(screen.getByText("Sân Canonical")).toBeInTheDocument();
    expect(screen.queryByText("Sân Legacy")).not.toBeInTheDocument();
  });

  it("falls back to an existing legacy area for a Field-less Match", () => {
    render(<AreaLine match={match({ fieldId: null, field: null, area: "trung_tam" })} />);
    expect(screen.getByText("Sân Trung Tâm")).toBeInTheDocument();
  });

  it("uses the same canonical precedence in the broadcast header", () => {
    render(<BroadcastCard match={match()} />);
    expect(screen.getAllByText("Sân Canonical")).toHaveLength(2);
    expect(screen.queryByText("Sân Legacy")).not.toBeInTheDocument();
  });

  it("renders the no-venue fallback when both snapshots are sparse", () => {
    render(<AreaLine match={match({ fieldId: null, field: null, area: null })} />);
    expect(screen.getByText("Chưa có sân")).toBeInTheDocument();
  });
});
