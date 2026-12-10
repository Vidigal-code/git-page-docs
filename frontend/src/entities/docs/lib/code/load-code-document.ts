import type { CodeDocument, CodeLanguage } from "../../model/types/code";
import { ConfigModuleError, parseConfigModule, parseConfigXml } from "../mermaid/parse-config-module";
import { codeConfigFromXml } from "./code-config-xml";
import { DEFAULT_CODE_PLAYBACK, parseCodeConfig, type ParsedCodeConfig } from "./parse-code-config";

/** Largest program the editor shows. */
export const MAX_CODE_SOURCE_CHARACTERS = 100_000;

/** Extensions of each language; the first one names a program written inside a configuration. */
export const CODE_EXTENSIONS: Readonly<Record<CodeLanguage, readonly string[]>> = {
  java: ["java"],
  rust: ["rs"],
  python: ["py"],
  csharp: ["cs"],
  cpp: ["cpp", "cc", "cxx", "hpp"],
  typescript: ["ts"],
  javascript: ["js", "mjs"],
  go: ["go"],
  c: ["c", "h"],
};

/**
 * A configuration is a `.json` or `.xml` file, or a script named `.config.js`,
 * `.config.mjs` or `.config.ts`: the name tells it apart from a program in
 * JavaScript or TypeScript.
 */
const CONFIG_FILE = /\.(?:json|xml|config\.(?:js|mjs|ts))$/i;
const XML_FILE = /\.xml$/i;
const SOURCE_EXTENSIONS = Object.values(CODE_EXTENSIONS).map(([first]) => `.${first}`).join(", ");
const ACCEPTED = `a configuration (.json, .xml, .config.js, .config.ts) or a source file (${SOURCE_EXTENSIONS})`;

/** Reads one repository text file; `null` when it does not exist or cannot be read. */
export type CodeTextReader = (path: string) => Promise<string | null>;

function baseName(path: string): string {
  return path.split("/").pop() ?? path;
}

/** The language a source file is written in, by its extension. */
export function codeLanguageOfFile(path: string): CodeLanguage | undefined {
  const extension = /\.([a-z]+)$/i.exec(baseName(path))?.[1].toLowerCase();
  if (!extension) return undefined;
  return (Object.keys(CODE_EXTENSIONS) as CodeLanguage[]).find((language) => CODE_EXTENSIONS[language].includes(extension));
}

/**
 * Path of a source file named by a configuration file, resolved against that
 * file's folder. Only a source file inside the same folder tree is accepted.
 */
export function resolveSourcePath(configPath: string, file: string): string | undefined {
  const normalized = file.trim().replaceAll("\\", "/").replace(/^\.\//, "");
  const segments = normalized.split("/");
  const escapes = /^[a-z][a-z\d+.-]*:/i.test(normalized) || normalized.startsWith("/") || segments.some((segment) => segment === ".." || segment === "");
  if (escapes || !codeLanguageOfFile(normalized)) return undefined;
  const folder = configPath.includes("/") ? configPath.slice(0, configPath.lastIndexOf("/") + 1) : "";
  return `${folder}${normalized}`;
}

function emptyDocument(fileName: string, issues: string[], language: CodeLanguage = "javascript"): CodeDocument {
  return { language, source: "", fileName, input: "", steps: [], breakpoints: [], playback: DEFAULT_CODE_PLAYBACK, issues };
}

function withSource(document: CodeDocument, source: string): CodeDocument {
  if (source.length <= MAX_CODE_SOURCE_CHARACTERS) return { ...document, source };
  return { ...document, source: "", issues: [...document.issues, `the program is larger than ${MAX_CODE_SOURCE_CHARACTERS} characters`] };
}

/** Steps and breakpoints inside the program; the ones past its last line are told to the reader. */
function withinProgram(document: CodeDocument, configName: string): CodeDocument {
  const lineCount = document.source.split("\n").length;
  const issues = [...document.issues];
  const steps = document.steps.filter((step, index) => {
    if (step.line <= lineCount) return true;
    issues.push(`${configName}: "debug.steps[${index}].line" is ${step.line}, but the program has ${lineCount} lines`);
    return false;
  });
  return { ...document, steps, breakpoints: document.breakpoints.filter((line) => line <= lineCount), issues };
}

function documentOf(config: ParsedCodeConfig, language: CodeLanguage, fileName: string, configName: string): CodeDocument {
  const document: CodeDocument = {
    ...emptyDocument(fileName, config.issues.map((issue) => `${configName}: ${issue}`), language),
    input: config.input,
    steps: config.steps,
    breakpoints: config.breakpoints,
    playback: config.playback,
  };
  if (config.title) document.title = config.title;
  if (config.description) document.description = config.description;
  if (config.output !== undefined) document.output = config.output;
  return document;
}

async function loadConfiguredDocument(path: string, readText: CodeTextReader): Promise<CodeDocument> {
  const configName = baseName(path);
  const fail = (issue: string, config?: ParsedCodeConfig) => emptyDocument(configName, [...(config?.issues ?? []).map((found) => `${configName}: ${found}`), issue]);
  const text = await readText(path);
  if (text === null) return fail(`the file "${path}" could not be read`);
  let raw: unknown;
  try {
    raw = XML_FILE.test(configName) ? codeConfigFromXml(parseConfigXml(text, configName)) : parseConfigModule(text, configName);
  } catch (error) {
    if (!(error instanceof ConfigModuleError)) throw error;
    return fail(`${configName}: ${error.message}`);
  }
  const config = parseCodeConfig(raw);
  if (config.source !== undefined) {
    if (!config.language) return fail(`${configName}: "language" is required when the program is written in "source"`, config);
    const fileName = configName.replace(CONFIG_FILE, `.${CODE_EXTENSIONS[config.language][0]}`);
    return withinProgram(withSource(documentOf(config, config.language, fileName, configName), config.source), configName);
  }
  if (!config.file) return fail(`${configName}: give the program as "file" or as "source"`, config);
  const sourcePath = resolveSourcePath(path, config.file);
  const language = config.language ?? (sourcePath && codeLanguageOfFile(sourcePath));
  if (!sourcePath || !language) return fail(`${configName}: "file" must name a source file in the folder of the configuration`, config);
  const source = await readText(sourcePath);
  if (source === null) return fail(`the file "${sourcePath}" could not be read`, config);
  return withinProgram(withSource(documentOf(config, language, baseName(sourcePath), configName), source), configName);
}

/** Loads a code route: a source file, or a configuration (`.json`, `.xml`, `.config.js`, `.config.ts`) that names the program, its input, its output and its steps. */
export async function loadCodeDocument(path: string, readText: CodeTextReader): Promise<CodeDocument> {
  if (CONFIG_FILE.test(path)) return loadConfiguredDocument(path, readText);
  const fileName = baseName(path);
  const language = codeLanguageOfFile(path);
  if (!language) return emptyDocument(fileName, [`"${path}" must be ${ACCEPTED}`]);
  const source = await readText(path);
  if (source === null) return emptyDocument(fileName, [`the file "${path}" could not be read`], language);
  return withSource(emptyDocument(fileName, [], language), source);
}
