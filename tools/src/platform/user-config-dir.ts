import os from "node:os";
import path from "node:path";

/** Environment variable that overrides the resolved user config directory. */
export const USER_CONFIG_DIR_ENV_VAR = "GITPAGEDOCS_CONFIG_DIR";

/** Folder of the user's home that holds the gitpagedocs configuration, the same on every platform. */
export const USER_CONFIG_DIR_NAME = ".gitpagedocs";

export interface UserConfigDirContext {
  /** Environment map (defaults to `process.env`). */
  env?: NodeJS.ProcessEnv;
  /** User home directory (defaults to `os.homedir()`). */
  homeDir?: string;
}

/**
 * The per-user gitpagedocs folder: `<home>/.gitpagedocs` on Windows, macOS and
 * Linux, where `<home>` is the home directory the operating system reports.
 * The `GITPAGEDOCS_CONFIG_DIR` environment variable names another folder.
 */
export function resolveUserConfigDir(context: UserConfigDirContext = {}): string {
  const env = context.env ?? process.env;
  const override = env[USER_CONFIG_DIR_ENV_VAR]?.trim();
  if (override) return path.resolve(override);
  return path.join(context.homeDir ?? os.homedir(), USER_CONFIG_DIR_NAME);
}
