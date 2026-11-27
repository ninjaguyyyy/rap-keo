import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { MatchType } from "@/generated/prisma/enums";
import { parseVenueInput } from "@/features/fields/schemas";
import {
  resolveFieldForMatch,
  snapshotFieldLocation,
} from "@/features/fields/transaction";
import { isFieldOperationError } from "@/features/fields/errors";
import {
  createFieldCorrelationId,
  logFieldEvent,
} from "@/features/fields/observability";
import {
  createTeamMatchSchema,
  type CreateTeamMatchState,
} from "./schemas";

async function getOwnedTeam(
  teamId: string,
  userId: string,
): Promise<{ error: string } | { teamId: string }> {
  const team = await db.team.findUnique({
    where: { id: teamId },
    select: { ownerId: true },
  });
  if (!team) return { error: "Đội không tồn tại." };
  if (team.ownerId !== userId) return { error: "Bạn không có quyền quản lý đội này." };
  return { teamId };
}

function toFieldErrors(
  issues: { path: PropertyKey[]; message: string }[],
): NonNullable<CreateTeamMatchState["fieldErrors"]> {
  const fields = new Set([
    "fieldType",
    "playTime",
    "venue",
    "area",
    "opponentName",
    "sideAName",
    "sideBName",
  ]);
  const fieldErrors: NonNullable<CreateTeamMatchState["fieldErrors"]> = {};
  for (const issue of issues) {
    const key = issue.path[0];
    if (typeof key === "string" && fields.has(key)) {
      const fieldKey = key as keyof NonNullable<CreateTeamMatchState["fieldErrors"]>;
      if (!fieldErrors[fieldKey]) fieldErrors[fieldKey] = issue.message;
    }
  }
  return fieldErrors;
}

export async function createTeamMatchWithField(
  _prev: CreateTeamMatchState,
  formData: FormData,
): Promise<CreateTeamMatchState> {
  const correlationId = createFieldCorrelationId();
  const startedAt = Date.now();
  let user;
  try {
    user = await requireUser();
  } catch {
    logFieldEvent({
      event: "field.attach",
      code: "UNAUTHORIZED",
      outcome: "failure",
      durationMs: Date.now() - startedAt,
      correlationId,
    });
    return { errorCode: "UNAUTHORIZED", error: "Bạn cần đăng nhập để tạo trận." };
  }

  const parsed = createTeamMatchSchema.safeParse({
    teamId: formData.get("teamId"),
    kind: formData.get("kind"),
    fieldType: formData.get("fieldType"),
    playTime: formData.get("playTime"),
    venue: parseVenueInput(formData),
    area: formData.get("area") || undefined,
    opponentName: formData.get("opponentName"),
    sideAName: formData.get("sideAName"),
    sideBName: formData.get("sideBName"),
  });
  if (!parsed.success) {
    return {
      errorCode: "VALIDATION_ERROR",
      fieldErrors: toFieldErrors(parsed.error.issues),
    };
  }

  const { teamId, kind, fieldType, playTime, venue, area } = parsed.data;
  const owned = await getOwnedTeam(teamId, user.id);
  if ("error" in owned) return { errorCode: "UNAUTHORIZED", error: owned.error };

  const isInternal = kind === "internal";
  const matchType = isInternal ? MatchType.INTERNAL : MatchType.FIND_OPPONENT;
  const sideAName = isInternal ? parsed.data.sideAName! : null;
  const sideBName = isInternal ? parsed.data.sideBName! : null;
  const opponentName = isInternal ? null : parsed.data.opponentName!;

  try {
    await db.$transaction(async (tx) => {
      const fieldSnapshot = await resolveFieldForMatch(tx, venue);
      const match = await tx.match.create({
        data: {
          creatorId: user.id,
          teamId,
          matchType,
          fieldType,
          skillTiers: [],
          fieldId: fieldSnapshot?.fieldId ?? null,
          area: fieldSnapshot?.name ?? area ?? null,
          fieldAtCreationStatus: fieldSnapshot?.status ?? null,
          playTimes: [playTime],
          status: "OPEN",
          isPrivate: true,
          opponentName,
          sideAName,
          sideBName,
          squadSeededAt: new Date(),
        },
      });
      if (fieldSnapshot) await snapshotFieldLocation(tx, match.id, fieldSnapshot);

      const teamMembers = await tx.teamMember.findMany({
        where: { teamId },
        select: { userId: true },
      });
      if (teamMembers.length === 0) return;

      await tx.matchSquadMember.createMany({
        data: teamMembers.map((member) => ({
          matchId: match.id,
          userId: member.userId,
          internalSide: null,
        })),
        skipDuplicates: true,
      });
    }, { maxWait: 100, timeout: 500 });
    revalidatePath(`/teams/${teamId}`);
    logFieldEvent({
      event: "field.attach",
      code: "FIELD_ATTACHED",
      outcome: "success",
      durationMs: Date.now() - startedAt,
      correlationId,
    });
    return { ok: true };
  } catch (error) {
    const code = isFieldOperationError(error) ? error.code : "WRITE_FAILED";
    logFieldEvent({
      event: "field.attach",
      code,
      outcome: "failure",
      durationMs: Date.now() - startedAt,
      correlationId,
    });
    if (isFieldOperationError(error) && (
      error.code === "VALIDATION_ERROR" ||
      error.code === "FIELD_NOT_FOUND" ||
      error.code === "FIELD_HIDDEN"
    )) {
      return {
        errorCode: error.code,
        fieldErrors: { venue: error.message },
      };
    }
    return { errorCode: "WRITE_FAILED", error: "Không tạo được trận. Thử lại nhé." };
  }
}
