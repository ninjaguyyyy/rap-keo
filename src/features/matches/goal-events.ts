import { z } from "zod";

export const matchGoalEventSchema = z.object({
  scorerUserId: z.string().uuid().nullable(),
  scorerParticipantPlayerId: z.string().uuid().nullable(),
  assistUserId: z.string().uuid().nullable(),
  assistParticipantPlayerId: z.string().uuid().nullable(),
  side: z.enum(["home", "away"]),
});

export type MatchGoalEvent = z.infer<typeof matchGoalEventSchema>;

export function parseMatchGoalEvents(value: unknown): MatchGoalEvent[] | null {
  const parsed = z.array(matchGoalEventSchema).safeParse(value);
  return parsed.success ? parsed.data : null;
}

export function getGoalPlayerKey(event: MatchGoalEvent, role: "scorer" | "assist"): string {
  if (role === "scorer") {
    if (event.scorerUserId) return `u:${event.scorerUserId}`;
    if (event.scorerParticipantPlayerId) return `p:${event.scorerParticipantPlayerId}`;
    return "";
  }

  if (event.assistUserId) return `u:${event.assistUserId}`;
  if (event.assistParticipantPlayerId) return `p:${event.assistParticipantPlayerId}`;
  return "";
}

type LegacyStat = {
  userId: string | null;
  participantPlayerId?: string | null;
  participantId?: string | null;
  goals: number;
  assists: number;
};

export function reconstructGoalRows<T extends string>(
  stats: LegacyStat[],
  sideFor: (stat: LegacyStat) => T,
  scorerKeyFor: (stat: LegacyStat) => string,
  assistKeyFor: (stat: LegacyStat) => string,
): { scorerKey: string; assistKey: string; side: T }[] {
  const rows = stats.flatMap((stat) =>
    Array.from({ length: Math.max(0, stat.goals) }, () => ({
      scorerKey: scorerKeyFor(stat),
      assistKey: "",
      side: sideFor(stat),
    })),
  );

  for (const stat of stats) {
    const assistKey = assistKeyFor(stat);
    if (!assistKey) continue;

    for (let count = 0; count < Math.max(0, stat.assists); count += 1) {
      const row = rows.find(
        (candidate) =>
          candidate.assistKey === "" &&
          candidate.scorerKey !== assistKey &&
          candidate.side === sideFor(stat),
      );
      if (row) row.assistKey = assistKey;
    }
  }

  return rows;
}
