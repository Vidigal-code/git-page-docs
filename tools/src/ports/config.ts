import type { MainConfigExtension } from "../config-format/config-part";

/**
 * Config-loading port: finds the main configuration file of a site, in any of
 * the formats it may be written in, and returns it with its parts joined.
 */
export type ConfigExtension = MainConfigExtension;

export interface LoadedConfig<TConfig = Record<string, unknown>> {
  readonly config: TConfig;
  /** Absolute path the config was resolved from. */
  readonly sourcePath: string;
  readonly extension: ConfigExtension;
}

export interface ConfigLoader {
  /** Resolve the main configuration file relative to a working directory. */
  resolveConfigPath(cwd: string): Promise<string | undefined>;
  loadGitPageDocsConfig<TConfig = Record<string, unknown>>(
    cwd: string,
  ): Promise<LoadedConfig<TConfig>>;
}
