import type { CodeDocument, CodeLanguage } from "../../model/types/code";
import type { SourceOrigin } from "../../model/types/source-origin";
import { CONFIG_FILE_NAMES, configFileStem, isConfigFileName, readJoinedConfig } from "../config/read-config-file";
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

const SOURCE_EXTENSIONS = Object.values(CODE_EXTENSIONS).map(([first]) => `.${first}`).join(", ");
const ACCEPTED = `a configuration (${CONFIG_FILE_NAMES}) or a source file (${SOURCE_EXTENSIONS})`;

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

/** The document with its program, and where that is kept; a program too large to show is not shown. */
function withSource(document: CodeDocument, source: string, origin: SourceOrigin): CodeDocument {
  if (source.length <= MAX_CODE_SOURCE_CHARACTERS) return { ...document, source, origin };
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
  const file = await readJoinedConfig(path, readText, codeConfigFromXml);
  const configName = file.name;
  const fail = (issue: string, config?: ParsedCodeConfig) => emptyDocument(configName, [...(config?.issues ?? []).map((found) => `${configName}: ${found}`), issue]);
  if ("issue" in file) return fail(file.issue);
  const config = parseCodeConfig(file.raw);
  if (config.source !== undefined) {
    if (!config.language) return fail(`${configName}: "language" is required when the program is written in "source"`, config);
    const fileName = `${configFileStem(configName)}.${CODE_EXTENSIONS[config.language][0]}`;
    return withinProgram(withSource(documentOf(config, config.language, fileName, configName), config.source, { path, kind: "inline" }), configName);
  }
  if (!config.file) return fail(`${configName}: give the program as "file" or as "source"`, config);
  const sourcePath = resolveSourcePath(path, config.file);
  const language = config.language ?? (sourcePath && codeLanguageOfFile(sourcePath));
  if (!sourcePath || !language) return fail(`${configName}: "file" must name a source file in the folder of the configuration`, config);
  const source = await readText(sourcePath);
  if (source === null) return fail(`the file "${sourcePath}" could not be read`, config);
  return withinProgram(withSource(documentOf(config, language, baseName(sourcePath), configName), source, { path: sourcePath, kind: "file" }), configName);
}

/**
 * Loads a code route: a source file, or a configuration that names the
 * program, its input, its output and its steps. The name of a file says it is
 * a configuration, which tells a script that is one apart from a program in
 * JavaScript or TypeScript.
 */
export async function loadCodeDocument(path: string, readText: CodeTextReader): Promise<CodeDocument> {
  if (isConfigFileName(path)) return loadConfiguredDocument(path, readText);
  const fileName = baseName(path);
  const language = codeLanguageOfFile(path);
  if (!language) return emptyDocument(fileName, [`"${path}" must be ${ACCEPTED}`]);
  const source = await readText(path);
  if (source === null) return emptyDocument(fileName, [`the file "${path}" could not be read`], language);
  return withSource(emptyDocument(fileName, [], language), source, { path, kind: "file" });
}
