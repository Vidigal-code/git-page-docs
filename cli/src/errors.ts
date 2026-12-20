/**
 * Something the person can put right: a command line that cannot mean what
 * was typed, or a step that needs something the project lacks. It is shown as
 * one line, without a stack.
 */
export class UsageError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = "UsageError";
  }
}

/** The person left a question without an answer: the command ends without an error. */
export class CancelledError extends Error {
  constructor() {
    super("Cancelled.");
    this.name = "CancelledError";
  }
}

export function isMissingFileError(error: unknown): boolean {
  return error instanceof Error && "code" in error && error.code === "ENOENT";
}

/** Something the system refused, such as a folder that cannot be written to or a full disk. The message of Node names the file. */
export function isSystemRefusal(error: unknown): error is Error {
  return error instanceof Error && "syscall" in error;
}
