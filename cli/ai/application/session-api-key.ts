import { SessionSecret } from "@gitpagedocs/tools";
import { PROVIDER_CATALOG, resolveApiKeyFromEnv, type EnvLookup } from "@gitpagedocs/tools/ai";
import type { AiProviderId } from "@gitpagedocs/tools/ports";

/** How the host asks for the key (masked terminal prompt, test double, ...). */
export type ApiKeyPrompt = (providerLabel: string) => Promise<string>;

export interface ResolveSessionApiKeyInput {
  readonly providerId: AiProviderId;
  /** Defaults to process.env. */
  readonly env?: EnvLookup;
  /** Absent when no terminal is available. */
  readonly prompt?: ApiKeyPrompt;
}

/**
 * The provider API key for this run only: read from the provider's environment
 * variable, otherwise typed at the prompt. It is sealed in memory and never
 * written to disk. Undefined for keyless providers or when no source has a key.
 */
export async function resolveSessionApiKey(input: ResolveSessionApiKeyInput): Promise<SessionSecret | undefined> {
  const spec = PROVIDER_CATALOG[input.providerId];
  if (spec.auth === "none") return undefined;

  const fromEnv = resolveApiKeyFromEnv(input.providerId, input.env);
  if (fromEnv) return SessionSecret.seal(fromEnv);

  const typed = (await input.prompt?.(spec.label))?.trim();
  return typed ? SessionSecret.seal(typed) : undefined;
}
