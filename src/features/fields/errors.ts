export type FieldErrorCode =
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "SEARCH_FAILED"
  | "FIELD_NOT_FOUND"
  | "FIELD_HIDDEN"
  | "WRITE_FAILED";

export class FieldOperationError extends Error {
  constructor(
    readonly code: FieldErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "FieldOperationError";
  }
}

export function isFieldOperationError(
  error: unknown,
): error is FieldOperationError {
  return error instanceof FieldOperationError;
}
