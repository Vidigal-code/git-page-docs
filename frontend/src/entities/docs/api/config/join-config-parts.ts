import { ConfigModuleError, resolveConfigExtends, type ConfigPartReader } from "@gitpagedocs/tools/config-format";
import type { ConfigError } from "@/entities/docs/model/types";

export interface JoinedConfig<T> {
  /** The configuration with its files joined in; as it was stored when one of them cannot be used. */
  config: T;
  configError?: ConfigError;
}

/**
 * Joins the files a stored configuration names in `extends`. `readText` reads a
 * path the way the configuration itself was read, so the files come from the
 * same place.
 */
export async function joinConfigParts<T>(stored: T, configPath: string, readText: ConfigPartReader): Promise<JoinedConfig<T>> {
  try {
    return { config: (await resolveConfigExtends(stored, configPath, readText)).config };
  } catch (error) {
    if (!(error instanceof ConfigModuleError)) throw error;
    return { config: stored, configError: { kind: "unusablePart", file: configPath, reason: error.message } };
  }
}
