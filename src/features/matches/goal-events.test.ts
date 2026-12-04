import { describe, expect, it } from "vitest";
import {
  getGoalPlayerKey,
  parseMatchGoalEvents,
  reconstructGoalRows,
} from "./goal-events";

describe("match goal events", () => {
  it("parses persisted scorer and assist references", () => {
    const value = [
      {
        scorerUserId: "11111111-1111-4111-8111-111111111111",
        scorerParticipantPlayerId: null,
        assistUserId: null,
        assistParticipantPlayerId: "22222222-2222-4222-8222-222222222222",
        side: "away",
      },
    ];

    const events = parseMatchGoalEvents(value);

    expect(events).toEqual(value);
    expect(events && getGoalPlayerKey(events[0], "scorer")).toBe(
      "u:11111111-1111-4111-8111-111111111111",
    );
    expect(events && getGoalPlayerKey(events[0], "assist")).toBe(
      "p:22222222-2222-4222-8222-222222222222",
    );
  });

  it("rejects malformed persisted goal details", () => {
    expect(parseMatchGoalEvents([{ side: "home" }])).toBeNull();
  });

  it("reconstructs legacy goals without dropping aggregate assists", () => {
    const rows = reconstructGoalRows(
      [
        { userId: "scorer", goals: 2, assists: 0 },
        { userId: "creator", goals: 0, assists: 1 },
      ],
      () => "home" as const,
      (stat) => stat.userId ?? "",
      (stat) => stat.userId ?? "",
    );

    expect(rows).toEqual([
      { scorerKey: "scorer", assistKey: "creator", side: "home" },
      { scorerKey: "scorer", assistKey: "", side: "home" },
    ]);
  });
});
