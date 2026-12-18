import path from "node:path";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import type { ConfigExtension, ConfigLoader, LoadedConfig } from "../ports/config";
import { CONFIG_BASE, CONFIG_EXTENSIONS } from "../constants/config";
import { ConfigurationError } from "../errors/app-error";
import { resolveConfigExtends } from "../config-format/config-extends";
import { parseConfigPart } from "../config-format/config-part";
import { ConfigModuleError } from "../config-format/parse-config-module";

/**
 * Node config loader for gitpagedocs/config.{json,js,ts,xml,txt,ini}. Behaviour
 * mirrors the frontend loader (src/entities/docs/api/io/config-loader.ts) so
 * the contract is identical: JSON is parsed, JS/TS are dynamically imported
 * (default export or module namespace), and XML, TXT and INI are read as data. The files the configuration names in `extends` are
 * joined in; they are read as data, never executed.
 */
export class GitPageDocsConfigLoader implements ConfigLoader {
  async resolveConfigPath(cwd: string = process.cwd()): Promise<string | undefined> {
    const base = path.join(cwd, CONFIG_BASE);
    for (const ext of CONFIG_EXTENSIONS) {
      const fullPath = base + ext;
      if (existsSync(fullPath)) return fullPath;
    }
    return undefined;
  }

  async loadGitPageDocsConfig<TConfig = Record<string, unknown>>(
    cwd: string = process.cwd(),
  ): Promise<LoadedConfig<TConfig>> {
    const sourcePath = await this.resolveConfigPath(cwd);
    if (!sourcePath) {
      throw new ConfigurationError(
        `No config file found. Expected one of: ${CONFIG_EXTENSIONS.map((e) => CONFIG_BASE + e).join(", ")}`,
        { details: { cwd } },
      );
    }
    const extension = path.extname(sourcePath) as ConfigExtension;
    const stored = await this.parse<TConfig>(sourcePath, extension);
    const config = await this.joinParts(stored, sourcePath, cwd);
    return { config, sourcePath, extension };
  }

  private async joinParts<TConfig>(stored: TConfig, sourcePath: string, cwd: string): Promise<TConfig> {
    const configPath = path.relative(cwd, sourcePath).replaceAll(path.sep, "/");
    const readText = (file: string) => readFile(path.join(cwd, file), "utf8").catch(() => null);
    try {
      return (await resolveConfigExtends(stored, configPath, readText)).config;
    } catch (error) {
      if (!(error instanceof ConfigModuleError)) throw error;
      throw new ConfigurationError(error.message, { cause: error, details: { cwd } });
    }
  }

  private async parse<TConfig>(resolvedPath: string, ext: ConfigExtension): Promise<TConfig> {
    if (ext === ".json") {
      const text = await readFile(resolvedPath, "utf8");
      return JSON.parse(text.trimStart()) as TConfig;
    }
    if (ext === ".js" || ext === ".ts") {
      const mod = (await import(pathToFileURL(resolvedPath).href)) as Record<string, unknown>;
      const value = (mod.default ?? mod) as TConfig | undefined;
      if (value == null) {
        throw new ConfigurationError(
          `Config file ${resolvedPath} did not export default or module.exports.`,
        );
      }
      return value;
    }
    return this.parseData<TConfig>(resolvedPath);
  }

  /** A configuration written as data: `.xml`, `.txt` or `.ini`. */
  private async parseData<TConfig>(resolvedPath: string): Promise<TConfig> {
    const text = await readFile(resolvedPath, "utf8");
    try {
      return parseConfigPart(text, path.basename(resolvedPath)) as TConfig;
    } catch (error) {
      if (!(error instanceof ConfigModuleError)) throw error;
      throw new ConfigurationError(error.message, { cause: error });
    }
  }
}

export const defaultConfigLoader = new GitPageDocsConfigLoader();
