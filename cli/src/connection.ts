const NO_ANSWER_IN_TIME = "TimeoutError";

/**
 * Whether a request failed before it was answered: no network, an unknown
 * host, a connection that was refused or broken, or no answer in time.
 * `fetch` throws a TypeError whose cause is what the network said; one
 * without a cause is a defect of the code.
 */
export function isConnectionFailure(error: unknown): error is Error {
  if (error instanceof TypeError) return error.cause !== undefined;
  return error instanceof DOMException && error.name === NO_ANSWER_IN_TIME;
}

/** What the network said: "getaddrinfo ENOTFOUND api.github.com", or only its code where it gives no text. */
function networkReason({ cause, message }: Error): string {
  if (!(cause instanceof Error)) return message;
  const code = "code" in cause && typeof cause.code === "string" ? cause.code : "";
  return cause.message || code || message;
}

/** A connection that failed, in one line. `check` is what the person can look at before trying again. */
export function describeConnectionFailure(error: Error, { target, check = "the connection" }: { target: string; check?: string }): string {
  return `${target} could not be reached: ${networkReason(error)}. Check ${check}, then run the command again.`;
}
