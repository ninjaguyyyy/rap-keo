import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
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
import { createMatchSchema, type CreateMatchState } from "./schemas";

export async function createMatchWithField(
  _prev: CreateMatchState,
  formData: FormData,
): Promise<CreateMatchState> {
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
    return {
      errorCode: "UNAUTHORIZED",
      error: "Bạn cần đăng nhập để tạo kèo.",
    };
  }

  const skillRaw = formData.getAll("skillTiers").filter(Boolean) as string[];
  const playTimesRaw = formData
    .getAll("playTimes")
    .map((value) => String(value).trim())
    .filter(Boolean);
  const parsed = createMatchSchema.safeParse({
    matchType: formData.get("matchType"),
    fieldType: formData.get("fieldType"),
    skillTiers: skillRaw,
    playTimes: playTimesRaw,
    neededPlayers: (() => {
      const raw = String(formData.get("neededPlayers") ?? "").trim();
      if (!raw) return undefined;
      const value = Number(raw);
      return Number.isFinite(value) ? value : undefined;
    })(),
    venue: parseVenueInput(formData),
    area: formData.get("area") || undefined,
    note: formData.get("note"),
  });

  if (!parsed.success) {
    const fieldErrors: CreateMatchState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (typeof key === "string") {
        const fieldKey = key as keyof NonNullable<CreateMatchState["fieldErrors"]>;
        if (!fieldErrors[fieldKey]) fieldErrors[fieldKey] = issue.message;
      }
    }
    return { errorCode: "VALIDATION_ERROR", fieldErrors };
  }

  const { matchType, fieldType, skillTiers, playTimes, neededPlayers, venue, area, note } = parsed.data;
  try {
    await db.$transaction(async (tx) => {
      const fieldSnapshot = await resolveFieldForMatch(tx, venue);
      const match = await tx.match.create({
        data: {
          creatorId: user.id,
          matchType,
          fieldType,
          skillTiers,
          playTimes,
          neededPlayers:
            matchType === "NEED_PLAYERS" || matchType === "INTERNAL"
              ? (neededPlayers ?? null)
              : null,
          fieldId: fieldSnapshot?.fieldId ?? null,
          area: fieldSnapshot?.name ?? area ?? null,
          fieldAtCreationStatus: fieldSnapshot?.status ?? null,
          note: note || null,
          status: "OPEN",
        },
      });
      if (fieldSnapshot) await snapshotFieldLocation(tx, match.id, fieldSnapshot);
    }, { maxWait: 100, timeout: 500 });

    logFieldEvent({
      event: "field.attach",
      code: "FIELD_ATTACHED",
      outcome: "success",
      durationMs: Date.now() - startedAt,
      correlationId,
    });
    revalidatePath("/matches");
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
    return {
      errorCode: "WRITE_FAILED",
      error: "Không tạo được kèo. Thử lại nhé.",
    };
  }
}
