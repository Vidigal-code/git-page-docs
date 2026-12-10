import type { MermaidDocument } from "../../model/types/mermaid";
import { ConfigModuleError, parseConfigModule } from "./parse-config-module";
import { DEFAULT_MERMAID_PLAYBACK, parseMermaidConfig } from "./parse-mermaid-config";

/** Largest diagram source the viewer renders. */
export const MAX_MERMAID_SOURCE_CHARACTERS = 50_000;

const DIAGRAM_FILE = /\.(mmd|mermaid)$/i;
const CONFIG_FILE = /\.(json|js|mjs|ts)$/i;

export type MermaidFileKind = "diagram" | "config";

/** Reads one repository text file; `null` when it does not exist or cannot be read. */
export type MermaidTextReader = (path: string) => Promise<string | null>;

export function mermaidFileKind(path: string): MermaidFileKind | undefined {
  if (DIAGRAM_FILE.test(path)) return "diagram";
  return CONFIG_FILE.test(path) ? "config" : undefined;
}

function baseName(path: string): string {
  return path.split("/").pop() ?? path;
}

/**
 * Path of a diagram named by a configuration file, resolved against that file's
 * folder. Only a file inside the same folder tree is accepted.
 */
export function resolveDiagramPath(configPath: string, diagram: string): string | undefined {
  const normalized = diagram.trim().replaceAll("\\", "/").replace(/^\.\//, "");
  const segments = normalized.split("/");
  const escapes = /^[a-z][a-z\d+.-]*:/i.test(normalized) || normalized.startsWith("/") || segments.some((segment) => segment === ".." || segment === "");
  if (escapes || mermaidFileKind(normalized) !== "diagram") return undefined;
  const folder = configPath.includes("/") ? configPath.slice(0, configPath.lastIndexOf("/") + 1) : "";
  return `${folder}${normalized}`;
}

function emptyDocument(fileName: string, issues: string[]): MermaidDocument {
  return { source: "", fileName, playback: DEFAULT_MERMAID_PLAYBACK, scenarios: [], details: [], issues };
}

function withSource(document: MermaidDocument, source: string): MermaidDocument {
  if (source.length <= MAX_MERMAID_SOURCE_CHARACTERS) return { ...document, source };
  return { ...document, source: "", issues: [...document.issues, `the diagram is larger than ${MAX_MERMAID_SOURCE_CHARACTERS} characters`] };
}

async function loadConfiguredDocument(path: string, readText: MermaidTextReader): Promise<MermaidDocument> {
  const fileName = baseName(path);
  const text = await readText(path);
  if (text === null) return emptyDocument(fileName, [`the file "${path}" could not be read`]);
  let raw: unknown;
  try {
    raw = parseConfigModule(text, fileName);
  } catch (error) {
    if (!(error instanceof ConfigModuleError)) throw error;
    return emptyDocument(fileName, [`${fileName}: ${error.message}`]);
  }
  const config = parseMermaidConfig(raw);
  const document: MermaidDocument = {
    source: "",
    fileName: fileName.replace(CONFIG_FILE, ".mmd"),
    playback: config.playback,
    scenarios: config.scenarios,
    details: config.details,
    issues: config.issues.map((issue) => `${fileName}: ${issue}`),
  };
  if (config.title) document.title = config.title;
  if (config.description) document.description = config.description;
  if (config.source) return withSource(document, config.source);
  if (!config.diagram) return document;
  const diagramPath = resolveDiagramPath(path, config.diagram);
  if (!diagramPath) {
    return { ...document, issues: [...document.issues, `${fileName}: "diagram" must name a .mmd file in the folder of the configuration`] };
  }
  const source = await readText(diagramPath);
  if (source === null) return { ...document, issues: [...document.issues, `the file "${diagramPath}" could not be read`] };
  return withSource({ ...document, fileName: baseName(diagramPath) }, source);
}

/** Loads a diagram route: a `.mmd` file, or a configuration file that names the diagram and its scenarios. */
export async function loadMermaidDocument(path: string, readText: MermaidTextReader): Promise<MermaidDocument> {
  const kind = mermaidFileKind(path);
  if (kind === "config") return loadConfiguredDocument(path, readText);
  const fileName = baseName(path);
  if (kind === undefined) return emptyDocument(fileName, [`"${path}" must be a .mmd, .json, .js or .ts file`]);
  const source = await readText(path);
  if (source === null) return emptyDocument(fileName, [`the file "${path}" could not be read`]);
  return withSource(emptyDocument(fileName, []), source);
}
