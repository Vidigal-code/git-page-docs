import type { XmlElement } from "@gitpagedocs/tools/config-format";
import { ConfigModuleError, parseConfigModule, parseConfigXml } from "../mermaid/parse-config-module";

/** A configuration is written as `.json`, `.xml`, `.config.js`, `.config.mjs` or `.config.ts`. */
const CONFIG_FILE = /\.(?:json|xml|config\.(?:js|mjs|ts))$/i;
const XML_FILE = /\.xml$/i;
const ANY_SCHEME = /^[a-z][a-z\d+.-]*:/i;
export const WEB_ADDRESS = /^https?:\/\//i;

/** Reads one repository text file; `null` when it does not exist or cannot be read. */
export type ConfigTextReader = (path: string) => Promise<string | null>;
/** The address a repository path or a web address is fetched from; empty when it is not one the viewer may open. */
export type ConfigUrlResolver = (path: string) => string;

/** What a configuration file holds, or the reason it could not be read. */
export type ConfigFileResult = { name: string; raw: unknown } | { name: string; issue: string };

/** Last part of a path or an address that is not empty, without its query. */
export function baseName(path: string): string {
  return path.split(/[?#]/)[0].split("/").reduce((last, segment) => segment || last, "");
}

/**
 * Path of a file named by a configuration, resolved against the folder of the
 * configuration. Only a file inside that folder tree is accepted.
 */
export function resolveConfigRelativePath(configPath: string, file: string): string | undefined {
  const normalized = file.trim().replaceAll("\\", "/").replace(/^\.\//, "");
  const segments = normalized.split("/");
  const escapes = ANY_SCHEME.test(normalized) || normalized.startsWith("/") || segments.some((segment) => segment === ".." || segment === "");
  if (escapes) return undefined;
  const folder = configPath.includes("/") ? configPath.slice(0, configPath.lastIndexOf("/") + 1) : "";
  return `${folder}${normalized}`;
}

/**
 * Reads the configuration at `path`, in any of its formats. An `.xml` file is
 * turned into the same keys the other formats use by `fromXml`.
 */
export async function readConfigFile(path: string, readText: ConfigTextReader, fromXml: (root: XmlElement) => unknown): Promise<ConfigFileResult> {
  const name = baseName(path);
  if (!CONFIG_FILE.test(name)) return { name, issue: `"${path}" must be a configuration (.json, .xml, .config.js, .config.ts)` };
  const text = await readText(path);
  if (text === null) return { name, issue: `the file "${path}" could not be read` };
  try {
    return { name, raw: XML_FILE.test(name) ? fromXml(parseConfigXml(text, name)) : parseConfigModule(text, name) };
  } catch (error) {
    if (!(error instanceof ConfigModuleError)) throw error;
    return { name, issue: `${name}: ${error.message}` };
  }
}
