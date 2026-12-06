import { legacyProviderToCatalogId, resolveApiKeyFromEnv, type EnvLookup } from "@gitpagedocs/tools/ai";
import type { AiProviderId } from "@gitpagedocs/tools/ports";
import { PROVIDER_CATALOG, type SessionSecret } from "@gitpagedocs/tools";
import { AiConfigFileRepository } from "../infrastructure/ai-config-file";
import type { AiCliConfig } from "../core/models/ai-cli-config";
import { resolveSessionApiKey, type ApiKeyPrompt } from "./session-api-key";

export interface ResolvedChatCredentials {
  readonly providerId: AiProviderId;
  readonly model: string;
  /** Sealed in memory for this run; absent for keyless providers. */
  readonly apiKey?: SessionSecret;
  readonly baseUrl?: string;
}

export interface ResolveChatCredentialsInput {
  /** Overrides the stored/detected provider (e.g. a `--provider` flag). */
  readonly providerOverride?: string;
  /** Overrides the stored/detected model (e.g. a `--model` flag). */
  readonly modelOverride?: string;
  /** Injectable for tests; defaults to a real config file repository. */
  readonly configRepo?: Pick<AiConfigFileRepository, "read">;
  /** Injectable for tests; defaults to process.env. */
  readonly env?: EnvLookup;
  /** Asks for the key when the environment has none; absent without a terminal. */
  readonly apiKeyPrompt?: ApiKeyPrompt;
}

/**
 * Resolves the provider, model and credentials for a chat run. Provider and
 * model: explicit overrides > stored .gitpagedocsconfig > first provider with
 * an environment key > openai. The API key is never stored: it comes from the
 * provider's environment variable or from the prompt, for this run only.
 * Returns null when the provider needs a key and none is available.
 */
export async function resolveChatCredentials(
  input: ResolveChatCredentialsInput,
): Promise<ResolvedChatCredentials | null> {
  const env = input.env ?? process.env;
  const configRepo = input.configRepo ?? new AiConfigFileRepository();
  const stored = await configRepo.read();

  const providerId = resolveProviderId(input.providerOverride, stored, env);
  const spec = PROVIDER_CATALOG[providerId];
  const model = input.modelOverride?.trim() || stored?.ai.model?.trim() || spec.defaultModel;
  const baseUrl = stored?.ai.baseUrl?.trim() || undefined;

  const apiKey = await resolveSessionApiKey({ providerId, env, prompt: input.apiKeyPrompt });
  if (spec.auth !== "none" && !apiKey) return null;

  return { providerId, model, apiKey, baseUrl };
}

/** Explicit override > stored config > first provider with an env key > openai. */
function resolveProviderId(override: string | undefined, stored: AiCliConfig | null, env: EnvLookup): AiProviderId {
  if (override) return legacyProviderToCatalogId(override);
  if (stored) return legacyProviderToCatalogId(stored.ai.provider);
  return firstProviderFromEnv(env) ?? "openai";
}

function firstProviderFromEnv(env: EnvLookup): AiProviderId | undefined {
  for (const id of Object.keys(PROVIDER_CATALOG) as AiProviderId[]) {
    if (resolveApiKeyFromEnv(id, env)) return id;
  }
  return undefined;
}
