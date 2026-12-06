import { findOutdatedConfigKeys } from "@gitpagedocs/tools/config-format";
import type { ConfigError } from "../model/types/docs";

/**
 * Checks a configuration exactly as it was read, before defaults are applied:
 * defaults would hide a file whose keys are no longer recognised.
 */
export function findConfigError(file: string, storedConfig: unknown): ConfigError | undefined {
  const keys = findOutdatedConfigKeys(storedConfig);
  return keys.length > 0 ? { kind: "outdatedFormat", file, keys } : undefined;
}
