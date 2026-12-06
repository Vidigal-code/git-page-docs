const REDACTED = "[redacted]";

/**
 * Removes known secret values from a text that is about to leave the process
 * (error message, log line, tool result). Longer secrets go first so a secret
 * that contains another one is replaced whole.
 */
export function redactSecrets(text: string, secrets: ReadonlyArray<string | undefined>): string {
  const values = secrets
    .map((secret) => secret?.trim() ?? "")
    .filter(Boolean)
    .sort((a, b) => b.length - a.length);
  return values.reduce((redacted, value) => redacted.replaceAll(value, REDACTED), text);
}
