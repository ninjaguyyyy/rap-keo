import { afterEach, describe, expect, it, vi } from "vitest";
import { createFieldLengthBucket, logFieldEvent } from "./observability";

afterEach(() => vi.restoreAllMocks());

describe("Field observability privacy", () => {
  it.each([
    [0, "zero"],
    [10, "small"],
    [11, "medium"],
    [81, "large"],
  ])("buckets %s into %s", (length, expected) => {
    expect(createFieldLengthBucket(length)).toBe(expected);
  });

  it("emits only the approved envelope keys", () => {
    const output = vi.spyOn(console, "error").mockImplementation(() => undefined);
    logFieldEvent({
      event: "field.search",
      code: "FIELD_SEARCH_SUCCEEDED",
      outcome: "success",
      durationMs: 12.4,
      resultCountBucket: "small",
      queryLengthBucket: "small",
      correlationId: "opaque-id",
    });

    const payload = JSON.parse(String(output.mock.calls[0][0]));
    expect(Object.keys(payload).sort()).toEqual([
      "code",
      "correlationId",
      "durationMs",
      "environment",
      "event",
      "outcome",
      "queryLengthBucket",
      "resultCountBucket",
      "timestamp",
    ]);
  });

  it("does not emit forbidden fields even if an untyped caller supplies them", () => {
    const output = vi.spyOn(console, "error").mockImplementation(() => undefined);
    logFieldEvent({
      event: "field.attach",
      code: "WRITE_FAILED",
      outcome: "failure",
      durationMs: 1,
      correlationId: "opaque-id",
      query: "secret query",
      error: "password token stack",
      fieldId: "11111111-1111-4111-8111-111111111111",
    } as never);

    const serialized = String(output.mock.calls[0][0]);
    expect(serialized).not.toContain("secret query");
    expect(serialized).not.toContain("password");
    expect(serialized).not.toContain("11111111-1111");
    expect(serialized).not.toContain('"error"');
  });

  it("normalizes negative/fractional durations", () => {
    const output = vi.spyOn(console, "error").mockImplementation(() => undefined);
    logFieldEvent({
      event: "field.attach",
      code: "FIELD_ATTACHED",
      outcome: "success",
      durationMs: -1.8,
      correlationId: "opaque-id",
    });
    expect(JSON.parse(String(output.mock.calls[0][0]))).toMatchObject({ durationMs: 0 });
  });

  it("does not derive correlation from domain identifiers", () => {
    const output = vi.spyOn(console, "error").mockImplementation(() => undefined);
    logFieldEvent({
      event: "field.attach",
      code: "FIELD_HIDDEN",
      outcome: "failure",
      durationMs: 1,
    });
    const payload = JSON.parse(String(output.mock.calls[0][0]));
    expect(payload.correlationId).toMatch(/^[0-9a-f-]{36}$/);
    expect(payload.correlationId).not.toContain("FIELD");
  });
});
