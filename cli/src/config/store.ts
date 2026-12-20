import fs from "node:fs/promises";
import path from "node:path";
import { ConfigurationError } from "@gitpagedocs/tools/errors";
import { readTextIfPresent } from "../files";
import { type ConfigLocationContext, configFileIn, currentConfigFile, rememberConfigFile } from "./location";
import { type GitPageDocsConfig, defaultConfig } from "./model";
import { FIX_ADVICE, parseConfig } from "./parse";

/** The file is replaced in one step, so a run that stops halfway leaves the earlier one whole. */
async function writeWhole(filePath: string, text: string): Promise<void> {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  const draft = `${filePath}.${process.pid}.tmp`;
  try {
    await fs.writeFile(draft, text, "utf-8");
    await fs.rename(draft, filePath);
  } finally {
    // A draft that took its place is no longer there; one that could not is not left behind.
    await fs.rm(draft, { force: true });
  }
}

/**
 * `.gitpagedocsconfig`: the one file with every setting of the CLI. It starts
 * in the folder of the CLI in the user's home and can be moved anywhere.
 */
export class ConfigStore {
  constructor(private readonly context: ConfigLocationContext = {}) {}

  filePath(): Promise<string> {
    return currentConfigFile(this.context);
  }

  async exists(): Promise<boolean> {
    return (await readTextIfPresent(await this.filePath())) !== undefined;
  }

  /** The configuration of the file; the default one while there is no file. */
  async load(): Promise<GitPageDocsConfig> {
    const filePath = await this.filePath();
    const text = await readTextIfPresent(filePath);
    if (text === undefined) return defaultConfig();
    let written: unknown;
    try {
      written = JSON.parse(text);
    } catch (error) {
      throw new ConfigurationError(`${filePath} is not valid JSON (${(error as Error).message}). ${FIX_ADVICE}`);
    }
    return parseConfig(written, filePath);
  }

  /** Writes the configuration and answers where. */
  async save(config: GitPageDocsConfig): Promise<string> {
    const filePath = await this.filePath();
    const { global, projects, config: behavior } = config;
    await writeWhole(filePath, `${JSON.stringify({ global, projects, config: behavior }, null, 2)}\n`);
    return filePath;
  }

  /**
   * Keeps the configuration in the folder (or file path) the user names from
   * now on, and answers where that is. A relative path starts in `baseDir`.
   */
  async moveTo(target: string, baseDir = process.cwd()): Promise<string> {
    const from = await this.filePath();
    const to = configFileIn(target, baseDir, this.context);
    if (to !== from) await this.changePlace(from, to);
    return to;
  }

  /** The file moves to its new place, unless that place already holds one: then that is the one in use. */
  private async changePlace(from: string, to: string): Promise<void> {
    const current = await readTextIfPresent(from);
    const alreadyThere = await readTextIfPresent(to);
    if (alreadyThere === undefined && current !== undefined) {
      await writeWhole(to, current);
      await fs.rm(from);
    }
    await rememberConfigFile(to, this.context);
  }

  /** Removes the file. False when there was none. */
  async clear(): Promise<boolean> {
    const filePath = await this.filePath();
    const existed = (await readTextIfPresent(filePath)) !== undefined;
    await fs.rm(filePath, { force: true });
    return existed;
  }
}
