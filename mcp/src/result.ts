import { isAppError, listApiKeysFromEnv, redactSecrets, toErrorMessage } from "@gitpagedocs/tools";

export interface TextResult {
  // Index signature matches the MCP SDK CallToolResult shape.
  [key: string]: unknown;
  content: Array<{ type: "text"; text: string }>;
  isError?: boolean;
}

export function text(value: string): TextResult {
  return { content: [{ type: "text", text: value }] };
}

export function json(value: unknown): TextResult {
  return text(JSON.stringify(value, null, 2));
}

/**
 * Error text for the MCP client. A provider can echo the request credentials in
 * its error body, so every API key of the environment is removed first.
 */
function describeThrown(error: unknown): string {
  if (isAppError(error)) return `${error.code}: ${error.message}`;
  return error instanceof Error ? `${error.name}: ${error.message}` : toErrorMessage(error);
}

/** The text of a failure as a client may see it, without any API key of the environment. */
export function describeFailure(error: unknown): string {
  return redactSecrets(describeThrown(error), listApiKeysFromEnv());
}

export function errorResult(error: unknown): TextResult {
  return { content: [{ type: "text", text: describeFailure(error) }], isError: true };
}

/** Wrap a tool handler so thrown errors become structured isError results. */
export function safe<TArgs>(
  handler: (args: TArgs) => Promise<TextResult>,
): (args: TArgs) => Promise<TextResult> {
  return async (args: TArgs) => {
    try {
      return await handler(args);
    } catch (error) {
      return errorResult(error);
    }
  };
}
