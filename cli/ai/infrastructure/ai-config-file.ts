import { existsSync } from "node:fs";
import fs from "node:fs/promises";
import path from "node:path";
import { ValidationError, resolveUserConfigDir } from "@gitpagedocs/tools";
import {
  AI_CLI_CONFIG_FILENAME,
  LEGACY_KEY_VAULT_FILENAME,
  type AiCliConfig,
} from "../core/models/ai-cli-config";
import { parseAiCliConfig } from "../core/models/parse-ai-cli-config";
import { PROJECT_SETTINGS_FILENAME, parseProjectSettings } from "../../settings/project-settings";

/** Owner-only directory/file permissions (no-op on Windows, enforced on POSIX). */
const CONFIG_DIR_MODE = 0o700;
const CONFIG_FILE_MODE = 0o600;

/** Fields earlier versions used to keep (or flag) an API key in the config file. */
const STORED_KEY_FIELDS = ["apiKey", "apiKeyEncrypted"] as const;

export interface AiConfigFileRepositoryOptions {
  /** Destination directory; defaults to the project when it has a settings file, else the per-user OS config directory. */
  configDir?: string;
  /** Project whose settings file is preferred; the current directory when omitted. */
  projectDir?: string;
}

/** The project settings file wins, so the AI commands share the settings of the project they run in. */
function resolveSettingsDir(projectDir: string = process.cwd()): string {
  return existsSync(path.join(projectDir, PROJECT_SETTINGS_FILENAME)) ? projectDir : resolveUserConfigDir();
}

function isMissingFileError(error: unknown): boolean {
  return error instanceof Error && (error as NodeJS.ErrnoException).code === "ENOENT";
}

/** Deletes a file; false when it was not there. */
async function removeIfPresent(filePath: string): Promise<boolean> {
  try {
    await fs.rm(filePath);
    return true;
  } catch (error) {
    if (isMissingFileError(error)) return false;
    throw error;
  }
}

function hasStoredKeyField(raw: unknown): boolean {
  if (typeof raw !== "object" || raw === null) return false;
  const ai = (raw as { ai?: unknown }).ai;
  if (typeof ai !== "object" || ai === null) return false;
  return STORED_KEY_FIELDS.some((field) => field in ai);
}

/**
 * Stores `.gitpagedocsconfig` in the per-user OS config directory
 * (`%APPDATA%\gitpagedocs` on Windows, `~/Library/Application Support/gitpagedocs`
 * on macOS, `$XDG_CONFIG_HOME/gitpagedocs` elsewhere) with owner-only
 * permissions. The file holds settings only: an API key is never written to it.
 */
export class AiConfigFileRepository {
  private readonly configDir: string;

  constructor(options: AiConfigFileRepositoryOptions = {}) {
    this.configDir = options.configDir ?? resolveSettingsDir(options.projectDir);
  }

  getConfigPath(): string {
    return path.join(this.configDir, AI_CLI_CONFIG_FILENAME);
  }

  async read(): Promise<AiCliConfig | null> {
    return parseAiCliConfig(await this.readRaw());
  }

  /** Deletes the stored configuration and any legacy key vault. Returns the removed paths. */
  async clear(): Promise<string[]> {
    const candidates = [path.resolve(this.getConfigPath()), path.resolve(this.getLegacyVaultPath())];
    const removed: string[] = [];
    for (const candidate of candidates) {
      if (await removeIfPresent(candidate)) removed.push(candidate);
    }
    return removed;
  }

  /** Writes the settings; anything that is not a known setting (a key included) is dropped. */
  async write(config: AiCliConfig): Promise<void> {
    const settings = parseAiCliConfig(config);
    if (!settings) throw new ValidationError("Cannot save an AI configuration without a supported provider.");
    const configPath = this.getConfigPath();
    await fs.mkdir(path.dirname(configPath), { recursive: true, mode: CONFIG_DIR_MODE });
    // The folder structure kept in the same file is not an AI setting and stays as it is.
    const structure = parseProjectSettings(await this.readRaw())?.structure;
    const data = `${JSON.stringify(structure ? { version: settings.version, structure, ai: settings.ai } : settings, null, 2)}\n`;
    await fs.writeFile(configPath, data, { encoding: "utf-8", mode: CONFIG_FILE_MODE });
  }

  /**
   * Erases API keys left on disk by earlier versions: the key fields of the
   * config file (the other settings are kept) and the legacy vault file.
   * Returns the cleaned paths.
   */
  async purgeStoredSecrets(): Promise<string[]> {
    const cleaned: string[] = [];
    const raw = await this.readRaw();
    if (hasStoredKeyField(raw)) {
      const settings = parseAiCliConfig(raw);
      if (settings) await this.write(settings);
      else await removeIfPresent(this.getConfigPath());
      cleaned.push(this.getConfigPath());
    }
    if (await removeIfPresent(this.getLegacyVaultPath())) cleaned.push(this.getLegacyVaultPath());
    return cleaned;
  }

  private getLegacyVaultPath(): string {
    return path.join(this.configDir, LEGACY_KEY_VAULT_FILENAME);
  }

  /** The parsed JSON of the config file, or null when it is missing or not JSON. */
  private async readRaw(): Promise<unknown> {
    try {
      return JSON.parse(await fs.readFile(this.getConfigPath(), "utf-8"));
    } catch (error) {
      if (isMissingFileError(error) || error instanceof SyntaxError) return null;
      throw error;
    }
  }
}
