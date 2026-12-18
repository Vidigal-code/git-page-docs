/**
 * Reads one file of a configuration, the main one or one of its parts: `.json`,
 * `.xml`, `.js`, `.mjs`, `.ts`, `.txt` or `.ini`, all of them into the same keys. Nothing is executed:
 * a script is read as data by `parseConfigModule`.
 */
import { ConfigModuleError, parseConfigModule } from "./parse-config-module";
import { parseConfigXml, type XmlElement } from "./parse-config-xml";

export type ConfigRecord = Record<string, unknown>;

type PartFormat = "module" | "xml" | "text" | "ini";

const FORMAT_BY_EXTENSION: Readonly<Record<string, PartFormat>> = {
  json: "module",
  js: "module",
  mjs: "module",
  ts: "module",
  xml: "xml",
  txt: "text",
  ini: "ini",
};
const ACCEPTED_EXTENSIONS = ".json, .xml, .js, .mjs, .ts, .txt or .ini";
const CONFIG_FILE_EXTENSION = /\.([A-Za-z]+)$/;
const INI_SECTION = /^\[(.*)\]$/;
/** Keys that would reach the prototype of an object instead of the configuration. */
const UNSAFE_KEYS: ReadonlySet<string> = new Set(["__proto__", "constructor", "prototype"]);
const XML_LIST_ITEM = "item";
const XML_TYPE = "type";
const TEXT_KEY = /^[A-Za-z_$][\w$-]*$/;
const TEXT_COMMENT = /^[#;]/;

export function isConfigRecord(value: unknown): value is ConfigRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** The value a record itself holds for a key, never one it inherits. */
function ownValue(record: ConfigRecord, key: string): unknown {
  return Object.hasOwn(record, key) ? record[key] : undefined;
}

function assertSafeKey(key: string): void {
  if (UNSAFE_KEYS.has(key)) throw new ConfigModuleError(`the key "${key}" is not accepted`);
}

/** A value typed as text: what JSON reads stays as JSON reads it, anything else is the text itself. */
function readScalar(text: string): unknown {
  const trimmed = text.trim();
  if (trimmed === "") return "";
  try {
    return JSON.parse(trimmed) as unknown;
  } catch {
    return trimmed;
  }
}

/** The value an element says it holds, for the cases its text cannot tell. */
function readTypedElement(element: XmlElement, type: string): unknown {
  const hasContent = element.children.length > 0 || element.text.trim() !== "";
  if (type === "string") return element.text.trim();
  if (type !== "list" && type !== "object") throw new ConfigModuleError(`the type "${type}" of "${element.name}" is not known; use string, list or object`);
  if (type === "list") return hasContent ? readXmlList(element) : [];
  return readXmlRecord(element);
}

function readXmlList(element: XmlElement): unknown[] {
  if (element.children.some((child) => child.name !== XML_LIST_ITEM)) {
    const isMixed = element.children.some((child) => child.name === XML_LIST_ITEM);
    throw new ConfigModuleError(isMixed ? `"${element.name}" mixes <item> with other elements` : `"${element.name}" is a list: write each value in an <item>`);
  }
  if (element.children.length === 0) throw new ConfigModuleError(`"${element.name}" is a list: write each value in an <item>`);
  return element.children.map(readXmlValue);
}

function readXmlRecord(element: XmlElement): ConfigRecord {
  if (element.children.length > 0 && element.text.trim() !== "") throw new ConfigModuleError(`"${element.name}" has text beside elements`);
  const record: ConfigRecord = {};
  for (const [name, text] of Object.entries(element.attributes)) {
    if (name === XML_TYPE) continue;
    assertSafeKey(name);
    record[name] = readScalar(text);
  }
  for (const child of element.children) {
    assertSafeKey(child.name);
    if (Object.hasOwn(record, child.name)) throw new ConfigModuleError(`"${child.name}" is repeated in "${element.name}"; write a list with <item> elements`);
    record[child.name] = readXmlValue(child);
  }
  return record;
}

/** An element with only text is a value, with only `<item>` elements a list, otherwise the keys of an object. */
function readXmlValue(element: XmlElement): unknown {
  const type = element.attributes[XML_TYPE];
  if (type !== undefined) return readTypedElement(element, type);
  const hasKeys = Object.keys(element.attributes).length > 0;
  if (element.children.length === 0 && !hasKeys) return readScalar(element.text);
  if (element.children.some((child) => child.name === XML_LIST_ITEM)) return readXmlList(element);
  return readXmlRecord(element);
}

/** The keys a dotted name is the path of: `site.footer` is `footer` inside `site`. */
function readKeyPath(name: string, number: number): string[] {
  const path = name.split(".");
  if (!path.every((key) => TEXT_KEY.test(key))) throw new ConfigModuleError(`line ${number}: "${name}" is not a key`);
  path.forEach(assertSafeKey);
  return path;
}

/** The path a section of an `.ini` part puts its keys under; `[]` goes back to the top. */
function readIniSection(trimmed: string, number: number): string[] {
  const name = INI_SECTION.exec(trimmed)?.[1].trim();
  if (name === undefined) throw new ConfigModuleError(`line ${number}: a section is written as [name]`);
  return name === "" ? [] : readKeyPath(name, number);
}

/** The line of a `.txt` or `.ini` part: `path.of.the.key = value`. */
function readTextLine(trimmed: string, number: number): { path: string[]; value: unknown } {
  const separator = trimmed.indexOf("=");
  const name = separator === -1 ? "" : trimmed.slice(0, separator).trim();
  if (name === "") throw new ConfigModuleError(`line ${number}: expected "key = value"`);
  return { path: readKeyPath(name, number), value: readScalar(trimmed.slice(separator + 1)) };
}

function setTextValue(record: ConfigRecord, path: readonly string[], value: unknown, number: number): void {
  let holder = record;
  path.slice(0, -1).forEach((key, depth) => {
    const current = ownValue(holder, key);
    if (current !== undefined && !isConfigRecord(current)) throw new ConfigModuleError(`line ${number}: "${path.slice(0, depth + 1).join(".")}" already holds a value`);
    const next = current ?? {};
    holder[key] = next;
    holder = next;
  });
  const last = path.at(-1) ?? "";
  const name = path.join(".");
  if (isConfigRecord(ownValue(holder, last))) throw new ConfigModuleError(`line ${number}: "${name}" already holds other keys`);
  if (Object.hasOwn(holder, last)) throw new ConfigModuleError(`line ${number}: "${name}" is repeated`);
  holder[last] = value;
}

/** The keys of a `.txt` part, or of an `.ini` one, whose `[section]` lines name where the keys after them go. */
function parseConfigText(text: string, hasSections: boolean): ConfigRecord {
  const record: ConfigRecord = {};
  let section: string[] = [];
  text.replace(/^﻿/, "").split(/\r?\n/).forEach((line, index) => {
    const trimmed = line.trim();
    const number = index + 1;
    if (trimmed === "" || TEXT_COMMENT.test(trimmed)) return;
    if (hasSections && trimmed.startsWith("[")) {
      section = readIniSection(trimmed, number);
      return;
    }
    const entry = readTextLine(trimmed, number);
    setTextValue(record, [...section, ...entry.path], entry.value, number);
  });
  return record;
}

/** The format the name of a file tells; an address may carry a query after it. */
function formatOf(fileName: string): PartFormat | undefined {
  const extension = CONFIG_FILE_EXTENSION.exec(fileName.split(/[?#]/)[0])?.[1].toLowerCase() ?? "";
  return Object.hasOwn(FORMAT_BY_EXTENSION, extension) ? FORMAT_BY_EXTENSION[extension] : undefined;
}

/** Whether a path names a configuration file of an accepted format. */
export function isConfigFilePath(path: string): boolean {
  return formatOf(path) !== undefined;
}

const READERS: Readonly<Record<PartFormat, (text: string, fileName: string) => unknown>> = {
  module: parseConfigModule,
  xml: (text, fileName) => readXmlRecord(parseConfigXml(text, fileName)),
  text: (text) => parseConfigText(text, false),
  ini: (text) => parseConfigText(text, true),
};

/** The keys a configuration file holds, whatever its format; the name of the file tells the format. */
export function parseConfigPart(text: string, fileName: string): ConfigRecord {
  const format = formatOf(fileName);
  if (!format) throw new ConfigModuleError(`${fileName} is not a configuration: use ${ACCEPTED_EXTENSIONS}`);
  const value = READERS[format](text, fileName);
  if (!isConfigRecord(value)) throw new ConfigModuleError(`${fileName} must hold keys, not a list or a single value`);
  return value;
}

function mergeValues(base: unknown, extension: unknown): unknown {
  if (extension === undefined) return base;
  if (isConfigRecord(base) && isConfigRecord(extension)) return mergeConfigParts(base, extension);
  if (Array.isArray(base) && Array.isArray(extension)) return [...(base as unknown[]), ...(extension as unknown[])];
  return extension;
}

/**
 * One configuration out of two: objects are joined key by key, lists are
 * joined one after the other, and any other value of `extension` replaces the
 * one of `base`. Neither is changed.
 */
export function mergeConfigParts(base: ConfigRecord, extension: ConfigRecord): ConfigRecord {
  const merged: ConfigRecord = {};
  for (const source of [base, extension]) {
    for (const [key, value] of Object.entries(source)) {
      if (!UNSAFE_KEYS.has(key)) merged[key] = mergeValues(ownValue(merged, key), value);
    }
  }
  return merged;
}

const JSON_FILE = /\.json$/i;

/**
 * What a configuration file holds, whatever its format: the name of the file
 * tells the format, and one without a known extension is JSON. A file that
 * cannot be read in its format gives null.
 */
export function readConfigFile(text: string, fileName: string): unknown {
  const name = fileName.split(/[?#]/)[0];
  try {
    return JSON_FILE.test(name) || !isConfigFilePath(name) ? (JSON.parse(text.replace(/^\ufeff/, "").trimStart()) as unknown) : parseConfigPart(text, name);
  } catch {
    return null;
  }
}

/** Extensions the main configuration file can have, in the order they are looked for. */
export const MAIN_CONFIG_EXTENSIONS = [".json", ".js", ".ts", ".xml", ".txt", ".ini"] as const;
export type MainConfigExtension = (typeof MAIN_CONFIG_EXTENSIONS)[number];

/** The main configuration file that was found; `config` is null when it cannot be read in its format. */
export interface FoundConfigFile {
  path: string;
  config: unknown;
}

/**
 * Looks for the main configuration file (`<base>.json`, `.js`, `.ts`, `.xml`,
 * `.txt` or `.ini`). The JSON one is asked for first and alone, so a
 * documentation that has it costs one read; the others are asked for together.
 */
export async function findMainConfigFile(base: string, readText: (path: string) => Promise<string | null>): Promise<FoundConfigFile | null> {
  const [first, ...others] = MAIN_CONFIG_EXTENSIONS.map((extension) => `${base}${extension}`);
  const firstText = await readText(first);
  if (firstText !== null) return { path: first, config: readConfigFile(firstText, first) };
  const texts = await Promise.all(others.map(readText));
  const found = texts.findIndex((text) => text !== null);
  const text = texts[found];
  return typeof text === "string" ? { path: others[found], config: readConfigFile(text, others[found]) } : null;
}
