import { SessionSecret, getProviderSpec } from "@gitpagedocs/tools";
import type { AiProviderId } from "@gitpagedocs/tools/ports";
import { providerDisplayName, providerNeedsKey } from "../config/providers";
import { UsageError } from "../errors";
import type { SecretRegistry } from "../logging/file-logger";
import type { Prompter } from "../ui/prompter";

export interface KeyRequest {
  providerId: AiProviderId;
  /** The question, when the command has its own wording for it. */
  message?: string;
  /** An empty answer is accepted and means "no key". */
  optional?: boolean;
}

export interface KeySource {
  env: NodeJS.ProcessEnv;
  prompter: Prompter;
  /** A person is at the terminal and can be asked. */
  terminal: boolean;
  secrets: SecretRegistry;
}

interface EnvironmentKey {
  name: string;
  value: string;
}

function keyOfEnvironment(providerId: AiProviderId, env: NodeJS.ProcessEnv): EnvironmentKey | undefined {
  for (const name of getProviderSpec(providerId).envVars) {
    const value = env[name]?.trim();
    if (value) return { name, value };
  }
  return undefined;
}

function seal(value: string, secrets: SecretRegistry): SessionSecret {
  const secret = SessionSecret.seal(value);
  secrets.add(secret);
  return secret;
}

async function askForKey({ providerId, message, optional }: KeyRequest, source: KeySource): Promise<string> {
  const fromEnvironment = keyOfEnvironment(providerId, source.env);
  const question = message ?? `${providerDisplayName(providerId)} API key:`;
  const fallback = fromEnvironment ? ` (Enter uses ${fromEnvironment.name})` : "";
  const typed = await source.prompter.secret({
    message: `${question}${fallback}`,
    validate: (value) => (value.trim() === "" && !fromEnvironment && !optional ? "A key is needed. It stays in memory and is never saved." : undefined),
  });
  return typed.trim() || fromEnvironment?.value || "";
}

/**
 * The key of a provider for this run, sealed in memory. It is asked each time
 * an AI feature runs and is never written anywhere; where nobody can be asked
 * it comes from the environment variable of the provider.
 *
 * Nothing is returned for a provider that needs no key, or when the key was
 * optional and none was given.
 */
export async function requestSessionKey(request: KeyRequest, source: KeySource): Promise<SessionSecret | undefined> {
  const { providerId, optional } = request;
  if (!providerNeedsKey(providerId)) return undefined;
  if (source.terminal) {
    const typed = await askForKey(request, source);
    return typed ? seal(typed, source.secrets) : undefined;
  }
  const fromEnvironment = keyOfEnvironment(providerId, source.env);
  if (fromEnvironment) return seal(fromEnvironment.value, source.secrets);
  if (optional) return undefined;
  const variable = getProviderSpec(providerId).envVars[0];
  throw new UsageError(`${providerDisplayName(providerId)} needs a key: set ${variable} for this run. The key is read from the environment, kept in memory and never saved.`);
}
