/**
 * Config-loading port: finds the main configuration file of a site, in any of
 * the formats it may be written in, and returns it with its parts joined.
 */
export type ConfigExtension = ".json" | ".js" | ".ts" | ".xml" | ".txt" | ".ini";

export interface LoadedConfig<TConfig = Record<string, unknown>> {
  readonly config: TConfig;
  /** Absolute path the config was resolved from. */
  readonly sourcePath: string;
  readonly extension: ConfigExtension;
}

export interface ConfigLoader {
  /** Resolve gitpagedocs/config.{json,js,ts} relative to a working directory. */
  resolveConfigPath(cwd: string): Promise<string | undefined>;
  loadGitPageDocsConfig<TConfig = Record<string, unknown>>(
    cwd: string,
  ): Promise<LoadedConfig<TConfig>>;
}
