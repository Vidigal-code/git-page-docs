import { isFolderName } from "../publish/site-address";
import { DOCUMENTATION_FORMATS, DOCUMENTATION_LANGUAGES, LOG_LEVELS, type LanguageCode } from "./model";
import { findProviderId } from "./providers";

export type SettingKind = "text" | "list" | "switch" | "number" | "choice";

/** One setting of the configuration file: where it is, what it holds and what it does. */
export interface SettingSpec {
  /** Where it is inside its section, with dots: `logging.level`. */
  path: string;
  kind: SettingKind;
  description: string;
  /** The values a `choice` takes. */
  choices?: readonly string[];
  /** The value that is meant, for one that can be written in more than one way. It is given what the file or the person wrote. */
  meant?: (written: unknown) => unknown;
  /** Why a value of the right kind cannot be used; nothing when it can. */
  check?: (value: unknown) => string | undefined;
}

/** The name of one folder: the copies of what is replaced are kept in a folder with the name of the project. */
const PROJECT_NAME = /^(?!\.+$)[^/\\]+$/;
const MAX_TEMPERATURE = 2;
const MAX_RETRIES = 10;
const MIN_TIMEOUT_MS = 1_000;
const MAX_PAGES = 50;
const MIN_CONTEXT_CHARS = 4_000;
const MAX_CONCURRENCY = 8;

/** Why a text cannot be the name of a project; nothing when it can. */
export function checkProjectName(name: string): string | undefined {
  return PROJECT_NAME.test(name.trim()) ? undefined : "expected the name of a folder, with no slash in it";
}

function checkProvider(value: unknown): string | undefined {
  return findProviderId(value as string) ? undefined : `"${value as string}" is not a provider the CLI knows: run "gitpagedocs provider" to list them`;
}

function checkUrl(value: unknown): string | undefined {
  return /^https?:\/\/\S+$/.test(value as string) ? undefined : "expected an address that starts with http:// or https://";
}

/** Codes people write for a language the site ships under another one: its Portuguese is the one of Brazil. */
const LANGUAGE_CODES: Readonly<Record<string, LanguageCode>> = { br: "pt", "pt-br": "pt" };

/** Each language once, by the code the site ships it under. */
function meantLanguages(written: unknown): unknown {
  if (!isTextList(written)) return written;
  const codes = written.map((language) => language.toLowerCase());
  return [...new Set(codes.map((code) => LANGUAGE_CODES[code] ?? code))];
}

function checkLanguages(value: unknown): string | undefined {
  const unknown = (value as string[]).find((language) => !(DOCUMENTATION_LANGUAGES as readonly string[]).includes(language));
  return unknown === undefined ? undefined : `"${unknown}" is not a language of the site: use ${DOCUMENTATION_LANGUAGES.join(", ")}`;
}

function checkNotEmpty(value: unknown): string | undefined {
  return (value as string).trim() === "" ? "expected a value" : undefined;
}

function checkFilledList(value: unknown): string | undefined {
  const items = value as string[];
  if (items.length === 0) return "expected at least one item";
  return items.some((item) => item.trim() === "") ? "an item is empty" : undefined;
}

function checkPublishPath(value: unknown): string | undefined {
  return isFolderName(value as string) ? undefined : 'expected one folder name of letters, numbers, ".", "_" and "-", such as "docs"';
}

function checkRange(minimum: number, maximum: number): (value: unknown) => string | undefined {
  return (value) => ((value as number) >= minimum && (value as number) <= maximum ? undefined : `expected a number from ${minimum} to ${maximum}`);
}

function checkWholeNumber(minimum: number, maximum = Number.MAX_SAFE_INTEGER): (value: unknown) => string | undefined {
  return (value) => {
    const number = value as number;
    if (!Number.isInteger(number) || number < minimum || number > maximum) {
      return maximum === Number.MAX_SAFE_INTEGER ? `expected a whole number of at least ${minimum}` : `expected a whole number from ${minimum} to ${maximum}`;
    }
    return undefined;
  };
}

/** The settings of `global` and of each entry of `projects`. */
export const DOCUMENTATION_SETTINGS: readonly SettingSpec[] = [
  { path: "provider", kind: "text", description: 'AI provider, by name or id: "Anthropic (Claude)", "OpenAI", "anthropic".', check: checkProvider },
  { path: "model", kind: "text", description: "Model of the provider; its default one when left out.", check: checkNotEmpty },
  { path: "baseUrl", kind: "text", description: "Endpoint of a provider hosted somewhere else, such as Ollama or Azure.", check: checkUrl },
  { path: "languages", kind: "list", description: `Languages to document (${DOCUMENTATION_LANGUAGES.join(", ")}); the first is the main one.`, meant: meantLanguages, check: checkLanguages },
  { path: "paths", kind: "list", description: "Folders, files and addresses (a GitHub folder, a web page) the documentation is written from.", check: checkFilledList },
  { path: "outputDir", kind: "text", description: 'Folder of the site, or the path of its config.json: "gitpagedocs/config.json".', check: checkNotEmpty },
  { path: "contextPrompt", kind: "text", description: "What the AI is told about the project and the documentation wanted." },
  { path: "layoutsDir", kind: "text", description: "Folder of the local layouts.", check: checkNotEmpty },
  { path: "publishPath", kind: "text", description: 'Path the site is published under: "docs" gives https://<owner>.github.io/<repo>/docs/.', check: checkPublishPath },
];

/** The settings of `config`. */
export const BEHAVIOR_SETTINGS: readonly SettingSpec[] = [
  { path: "interactive", kind: "switch", description: "Ask in the terminal for what the command line leaves out." },
  { path: "autoUpdate", kind: "switch", description: "Tell when a newer version of the CLI was published." },
  { path: "versionControl", kind: "switch", description: "Keep the earlier versions of a generated documentation next to the new one." },
  { path: "backup", kind: "switch", description: "Copy what a generation replaces before replacing it." },
  { path: "overwrite", kind: "switch", description: "Replace an existing documentation without asking." },
  { path: "logging.enabled", kind: "switch", description: "Note in a log file what each command wrote, published or changed, and why one failed. A key is never written." },
  { path: "logging.level", kind: "choice", choices: LOG_LEVELS, description: `The least important line that is logged: ${LOG_LEVELS.join(", ")}.` },
  { path: "logging.outputDir", kind: "text", description: "Folder of the log files: a full path, or a folder inside the folder of the CLI.", check: checkNotEmpty },
  { path: "documentation.format", kind: "choice", choices: DOCUMENTATION_FORMATS, description: "Format of the generated pages." },
  { path: "documentation.includeExamples", kind: "switch", description: "Show how to use what is documented, with examples." },
  { path: "documentation.includeDependencies", kind: "switch", description: "Document what the project depends on." },
  { path: "documentation.includeArchitecture", kind: "switch", description: "Document how the project is built, with a diagram." },
  { path: "documentation.includeApiReference", kind: "switch", description: "Document the commands, functions and options the project offers." },
  { path: "documentation.maxPages", kind: "number", description: "The most pages a generated documentation has.", check: checkWholeNumber(1, MAX_PAGES) },
  { path: "ai.temperature", kind: "number", description: "How much the answers vary, from 0 to 2. Sent to the models that accept it.", check: checkRange(0, MAX_TEMPERATURE) },
  { path: "ai.maxRetries", kind: "number", description: "Times a request that failed for a passing reason is sent again.", check: checkWholeNumber(0, MAX_RETRIES) },
  { path: "ai.timeout", kind: "number", description: "Milliseconds a provider may stay silent before the request is given up.", check: checkWholeNumber(MIN_TIMEOUT_MS) },
  { path: "ai.contextChars", kind: "number", description: "Characters of the sources sent to the model in one request; lower it for a model with a small context.", check: checkWholeNumber(MIN_CONTEXT_CHARS) },
  { path: "ai.concurrency", kind: "number", description: "Requests sent to the provider at the same time; 1 for a model that runs on this machine.", check: checkWholeNumber(1, MAX_CONCURRENCY) },
];

type Shape = "string" | "boolean" | "number" | "list";

const SHAPE_OF: Record<SettingKind, Shape> = { text: "string", choice: "string", switch: "boolean", number: "number", list: "list" };

const EXPECTED: Record<Shape, string> = {
  string: "expected text",
  boolean: "expected true or false",
  number: "expected a number",
  list: "expected a list of text",
};

function isTextList(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function hasShape(value: unknown, shape: Shape): boolean {
  if (shape === "list") return isTextList(value);
  if (shape === "number") return typeof value === "number" && Number.isFinite(value);
  return typeof value === shape;
}

/** Why `value` cannot be stored in the setting; nothing when it can. */
export function checkSetting(spec: SettingSpec, value: unknown): string | undefined {
  const shape = SHAPE_OF[spec.kind];
  if (!hasShape(value, shape)) return EXPECTED[shape];
  if (spec.choices && !spec.choices.includes(value as string)) return `expected one of: ${spec.choices.join(", ")}`;
  return spec.check?.(value);
}

const SWITCH_WORDS: Readonly<Record<string, boolean>> = { true: true, on: true, yes: true, false: false, off: false, no: false };

/** The value a setting holds for what was written for it. */
export function meantValue({ meant }: SettingSpec, written: unknown): unknown {
  return meant ? meant(written) : written;
}

function typedValue(kind: SettingKind, text: string): unknown {
  const trimmed = text.trim();
  if (kind === "switch") return SWITCH_WORDS[trimmed.toLowerCase()];
  if (kind === "number") return trimmed === "" ? undefined : Number(trimmed);
  if (kind === "list") return trimmed.split(",").map((item) => item.trim()).filter((item) => item !== "");
  return trimmed;
}

/** What a value typed on the command line means for a setting; `undefined` when it means nothing for its kind. */
export function readSettingText(spec: SettingSpec, text: string): unknown {
  return meantValue(spec, typedValue(spec.kind, text));
}

export type Section = Record<string, unknown>;

export function isSection(value: unknown): value is Section {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** The value at a dotted path, or `undefined` when a step of the way is missing. */
export function valueAt(section: Section, path: string): unknown {
  let current: unknown = section;
  for (const step of path.split(".")) {
    if (!isSection(current)) return undefined;
    current = current[step];
  }
  return current;
}

/** A copy of `section` with the value at a dotted path set, or removed when it is `undefined`. */
export function withValueAt(section: Section, path: string, value: unknown): Section {
  const [step, ...rest] = path.split(".");
  const copy: Section = { ...section };
  if (rest.length > 0) {
    const inner = isSection(copy[step]) ? copy[step] : {};
    copy[step] = withValueAt(inner, rest.join("."), value);
  } else if (value === undefined) {
    delete copy[step];
  } else {
    copy[step] = value;
  }
  return copy;
}

/** Every dotted path of the leaves of a section. */
export function leafPaths(section: Section, prefix = ""): string[] {
  return Object.entries(section).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    return isSection(value) ? leafPaths(value, path) : [path];
  });
}
