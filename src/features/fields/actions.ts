"use server";

import { FieldOperationError } from "./errors";
import {
  createFieldCorrelationId,
  createFieldLengthBucket,
  logFieldEvent,
} from "./observability";
import { searchFields } from "./queries";
import { fieldSearchSchema } from "./schemas";
import type { FieldOptionDto } from "./types";

export async function searchFieldOptions(query: string): Promise<FieldOptionDto[]> {
  const parsed = fieldSearchSchema.safeParse({ query });
  if (!parsed.success) {
    throw new FieldOperationError("VALIDATION_ERROR", "Nhập tên sân hợp lệ");
  }

  const correlationId = createFieldCorrelationId();
  const startedAt = Date.now();
  try {
    const results = await searchFields(parsed.data.query);
    logFieldEvent({
      event: "field.search",
      code: "FIELD_SEARCH_SUCCEEDED",
      outcome: "success",
      durationMs: Date.now() - startedAt,
      resultCountBucket: createFieldLengthBucket(results.length),
      queryLengthBucket: createFieldLengthBucket(parsed.data.query.length),
      correlationId,
    });
    return results;
  } catch (error) {
    logFieldEvent({
      event: "field.search",
      code: error instanceof FieldOperationError ? error.code : "SEARCH_FAILED",
      outcome: "failure",
      durationMs: Date.now() - startedAt,
      queryLengthBucket: createFieldLengthBucket(parsed.data.query.length),
      correlationId,
    });
    throw error;
  }
}
