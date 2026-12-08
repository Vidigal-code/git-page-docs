const USAGE_ERROR_NAME = "UsageError";

/** A command the user wrote in a way that cannot be run: reported as its message alone, with no stack. */
export class UsageError extends Error {
  constructor(message: string) {
    super(message);
    this.name = USAGE_ERROR_NAME;
  }
}

/** Told by its name, which holds when the error comes from another copy of this module. */
export function isUsageError(error: unknown): error is UsageError {
  return error instanceof Error && error.name === USAGE_ERROR_NAME;
}
