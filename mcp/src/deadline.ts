import { ProviderError } from "@gitpagedocs/tools";

/** Longest wait for one AI provider answer unless the environment sets another. */
export const DEFAULT_PROVIDER_TIMEOUT_MS = 300_000;

const MAX_PROVIDER_TIMEOUT_MS = 3_600_000;
const TIMEOUT_ENV_KEY = "GITPAGEDOCS_AI_TIMEOUT_MS";

/** The configured limit: a whole number of milliseconds up to one hour, else the default. */
export function providerTimeoutMs(env: NodeJS.ProcessEnv = process.env): number {
  const raw = env[TIMEOUT_ENV_KEY]?.trim() ?? "";
  if (!/^\d+$/.test(raw)) return DEFAULT_PROVIDER_TIMEOUT_MS;
  const value = Number(raw);
  return value >= 1 && value <= MAX_PROVIDER_TIMEOUT_MS ? value : DEFAULT_PROVIDER_TIMEOUT_MS;
}

/**
 * Runs one provider call under a time limit. A model that stalls would otherwise
 * hold the tool call open forever; the signal cancels the request itself.
 */
export async function withProviderDeadline<T>(run: (signal: AbortSignal) => Promise<T>): Promise<T> {
  const limit = providerTimeoutMs();
  const signal = AbortSignal.timeout(limit);
  try {
    return await run(signal);
  } catch (error) {
    if (!signal.aborted) throw error;
    throw new ProviderError(
      `The AI provider did not answer within ${limit / 1000}s. Raise ${TIMEOUT_ENV_KEY} for slow local models.`,
    );
  }
}
