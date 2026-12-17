import fs from "node:fs/promises";
import path from "node:path";
import { resolveUserConfigDir } from "@gitpagedocs/tools";
import { isMissingFileError } from "./missing-file-error";
import { ProjectFoldersFile } from "./project-folders-file";
import {
  PROJECT_SETTINGS_FILENAME,
  createDefaultProjectSettings,
  parseProjectSettings,
  type ProjectSettings,
} from "./project-settings";

/** Where a settings file lives: in the project (shared with it) or in the per-user configuration folder. */
export type SettingsScope = "project" | "user";
export const SETTINGS_SCOPES: readonly SettingsScope[] = ["project", "user"];

export interface SettingsLocation {
  scope: SettingsScope;
  path: string;
}

export interface ProjectSettingsStoreOptions {
  /** Project root; the current folder when omitted. */
  projectDir?: string;
  /** Per-user configuration folder; the one of the operating system when omitted. */
  userDir?: string;
}

/** Owner-only permissions for the per-user file (no effect on Windows). */
const USER_DIR_MODE = 0o700;
const USER_FILE_MODE = 0o600;

async function fileExists(filePath: string): Promise<boolean> {
  try {
    return (await fs.stat(filePath)).isFile();
  } catch (error) {
    if (isMissingFileError(error)) return false;
    throw error;
  }
}

/**
 * Reads and writes the settings file. The project file wins over the per-user
 * one, so every command of a project works from the same settings. The folders
 * a project declares to the site win over both.
 */
export class ProjectSettingsStore {
  private readonly directories: Readonly<Record<SettingsScope, string>>;
  private readonly foldersFile: ProjectFoldersFile;

  constructor(options: ProjectSettingsStoreOptions = {}) {
    this.directories = { project: options.projectDir ?? process.cwd(), user: options.userDir ?? resolveUserConfigDir() };
    this.foldersFile = new ProjectFoldersFile(this.directories.project);
  }

  pathFor(scope: SettingsScope): string {
    return path.join(this.directories[scope], PROJECT_SETTINGS_FILENAME);
  }

  /** The settings file in use, or null when there is none yet. */
  async locate(): Promise<SettingsLocation | null> {
    for (const scope of SETTINGS_SCOPES) {
      const filePath = this.pathFor(scope);
      if (await fileExists(filePath)) return { scope, path: filePath };
    }
    return null;
  }

  /** False when a settings file exists but cannot be used as written. */
  async isReadable(): Promise<boolean> {
    const location = await this.locate();
    return location === null || (await this.readFile(location.path)) !== null;
  }

  /**
   * The settings in use; the defaults when there is no settings file or it cannot be used.
   * Throws a ConfigurationError when the file that declares the folders cannot be used.
   */
  async read(): Promise<ProjectSettings> {
    const location = await this.locate();
    const settings = (location ? await this.readFile(location.path) : null) ?? createDefaultProjectSettings();
    const declared = await this.foldersFile.read();
    return declared ? { ...settings, structure: declared.structure } : settings;
  }

  /** Writes the known settings (a key is never among them) to `scope`, or to where the file already is. */
  async write(settings: ProjectSettings, scope?: SettingsScope): Promise<SettingsLocation> {
    const target = scope ?? (await this.locate())?.scope ?? "project";
    const sanitized = parseProjectSettings(settings) ?? createDefaultProjectSettings();
    const filePath = this.pathFor(target);
    const data = `${JSON.stringify(sanitized, null, 2)}\n`;
    if (target === "user") {
      await fs.mkdir(path.dirname(filePath), { recursive: true, mode: USER_DIR_MODE });
      await fs.writeFile(filePath, data, { encoding: "utf-8", mode: USER_FILE_MODE });
    } else {
      await this.foldersFile.update(sanitized.structure);
      await fs.writeFile(filePath, data, "utf-8");
    }
    return { scope: target, path: filePath };
  }

  /** Creates the project file with the settings in use when no settings file exists. */
  async ensure(): Promise<SettingsLocation> {
    return (await this.locate()) ?? this.write(await this.read(), "project");
  }

  /** Deletes the settings files. Returns the removed paths. */
  async clear(): Promise<string[]> {
    const removed: string[] = [];
    for (const scope of SETTINGS_SCOPES) {
      const filePath = this.pathFor(scope);
      if (await fileExists(filePath)) {
        await fs.rm(filePath);
        removed.push(filePath);
      }
    }
    return removed;
  }

  private async readFile(filePath: string): Promise<ProjectSettings | null> {
    try {
      return parseProjectSettings(JSON.parse(await fs.readFile(filePath, "utf-8")));
    } catch (error) {
      if (isMissingFileError(error) || error instanceof SyntaxError) return null;
      throw error;
    }
  }
}
