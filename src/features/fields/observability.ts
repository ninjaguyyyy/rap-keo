import { randomUUID } from "node:crypto";
import type { FieldErrorCode } from "./errors";

type FieldEventCode = FieldErrorCode | "FIELD_SEARCH_SUCCEEDED" | "FIELD_ATTACHED";
type FieldEventOutcome = "success" | "failure";
type Bucket = "zero" | "small" | "medium" | "large";

export type FieldObservabilityEvent = {
  event: "field.search" | "field.attach";
  code: FieldEventCode;
  outcome: FieldEventOutcome;
  durationMs: number;
  resultCountBucket?: Bucket;
  queryLengthBucket?: Bucket;
  correlationId?: string;
};

function sizeBucket(value: number): Bucket {
  if (value === 0) return "zero";
  if (value <= 10) return "small";
  if (value <= 80) return "medium";
  return "large";
}

export function createFieldCorrelationId(): string {
  return randomUUID();
}

export function createFieldLengthBucket(value: number): Bucket {
  return sizeBucket(value);
}

export function logFieldEvent(event: FieldObservabilityEvent): void {
  console.error(
    JSON.stringify({
      event: event.event,
      code: event.code,
      outcome: event.outcome,
      durationMs: Math.max(0, Math.round(event.durationMs)),
      ...(event.resultCountBucket
        ? { resultCountBucket: event.resultCountBucket }
        : {}),
      ...(event.queryLengthBucket
        ? { queryLengthBucket: event.queryLengthBucket }
        : {}),
      correlationId: event.correlationId ?? createFieldCorrelationId(),
      environment: process.env.NODE_ENV ?? "development",
      timestamp: new Date().toISOString(),
    }),
  );
}
