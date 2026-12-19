import {
  ConfigModuleError,
  EXTENDS_KEY,
  parseConfigModule,
  parseConfigPart,
  parseConfigXml,
  resolveConfigExtends,
  resolveConfigRelativePath,
  type NamedConfigPart,
  type XmlElement,
} from "@gitpagedocs/tools/config-format";
import { childrenOf } from "./xml-values";

/**
 * A configuration is written as `.json`, `.xml`, `.txt`, `.ini`, `.config.js`,
 * `.config.mjs` or `.config.ts`: the name of a script says it is one, which
 * tells it apart from a program in JavaScript or TypeScript.
 */
const CONFIG_FILE = /\.(?:json|xml|txt|ini|config\.(?:js|mjs|ts))$/i;
const XML_FILE = /\.xml$/i;
/** Lines of `key = value`, under `[section]` lines in an `.ini` file. */
const TEXT_FILE = /\.(?:txt|ini)$/i;
/** The names a configuration can have, as they are told to the author. */
export const CONFIG_FILE_NAMES = ".json, .xml, .txt, .ini, .config.js, .config.ts";
export const WEB_ADDRESS = /^https?:\/\//i;

/** Reads one repository text file; `null` when it does not exist or cannot be read. */
export type ConfigTextReader = (path: string) => Promise<string | null>;
/** The address a repository path or a web address is fetched from; empty when it is not one the viewer may open. */
export type ConfigUrlResolver = (path: string) => string;
/** The keys an `.xml` file of one kind of configuration describes. */
export type ConfigXmlReader = (root: XmlElement) => Record<string, unknown>;

/** What a configuration file holds, or the reason it could not be read. */
export type ConfigFileResult = { name: string; raw: unknown } | { name: string; issue: string };

/** Last part of a path or an address that is not empty, without its query. */
export function baseName(path: string): string {
  return path.split(/[?#]/)[0].split("/").reduce((last, segment) => segment || last, "");
}

export { resolveConfigRelativePath } from "@gitpagedocs/tools/config-format";

/** Whether the name of a file says it is a configuration. */
export function isConfigFileName(name: string): boolean {
  return CONFIG_FILE.test(name);
}

/** The name of a configuration file without what makes it one: `tour.config.ts` is `tour`. */
export function configFileStem(name: string): string {
  return name.replace(CONFIG_FILE, "");
}

/**
 * The keys an `.xml` configuration describes, with the files it names: each in
 * an `<extends>` element, or in an `<item>` of one, as a list is written in
 * the other configuration files.
 */
function readXmlConfig(text: string, name: string, fromXml: ConfigXmlReader): Record<string, unknown> {
  const root = parseConfigXml(text, name);
  const named = childrenOf(root, EXTENDS_KEY).flatMap((element) => (element.children.length > 0 ? element.children : [element]).map((file) => file.text.trim()));
  return named.length > 0 ? { ...fromXml(root), [EXTENDS_KEY]: named } : fromXml(root);
}

/** What the text of a configuration file holds, in the format its name tells. */
function parseConfigText(text: string, name: string, fromXml: ConfigXmlReader | undefined): unknown {
  if (fromXml && XML_FILE.test(name)) return readXmlConfig(text, name, fromXml);
  return TEXT_FILE.test(name) ? parseConfigPart(text, name) : parseConfigModule(text, name);
}

/** Finds an `.xml` file a configuration names, so that it is read with the elements of that kind of configuration. */
function xmlPartLocator(readText: ConfigTextReader, fromXml: ConfigXmlReader) {
  return (name: string, namedBy: string): NamedConfigPart | undefined => {
    const path = resolveConfigRelativePath(namedBy, name);
    if (!path || !XML_FILE.test(path)) return undefined;
    return {
      path,
      read: async () => {
        const text = await readText(path);
        return text === null ? null : readXmlConfig(text, baseName(path), fromXml);
      },
    };
  };
}

/**
 * Reads the configuration at `path`, with the files it names in `extends`
 * joined in. Those files are inside its folder, in any format a configuration
 * part has. With `fromXml`, an `.xml` file, the configuration or one it names,
 * is turned by it into the keys the other formats use.
 */
export async function readJoinedConfig(path: string, readText: ConfigTextReader, fromXml?: ConfigXmlReader): Promise<ConfigFileResult> {
  const name = baseName(path);
  const text = await readText(path);
  if (text === null) return { name, issue: `the file "${path}" could not be read` };
  try {
    const locatePart = fromXml && xmlPartLocator(readText, fromXml);
    return { name, raw: (await resolveConfigExtends(parseConfigText(text, name, fromXml), path, readText, { locatePart })).config };
  } catch (error) {
    if (!(error instanceof ConfigModuleError)) throw error;
    return { name, issue: `${name}: ${error.message}` };
  }
}

/**
 * Reads the configuration at `path`, in any of its formats and with the files
 * it names in `extends` joined in. An `.xml` file is turned into the same keys
 * the other formats use by `fromXml`.
 */
export async function readConfigFile(path: string, readText: ConfigTextReader, fromXml: ConfigXmlReader): Promise<ConfigFileResult> {
  const name = baseName(path);
  if (!isConfigFileName(name)) return { name, issue: `"${path}" must be a configuration (${CONFIG_FILE_NAMES})` };
  return readJoinedConfig(path, readText, fromXml);
}
