import type { MermaidDocument } from "../../model/types/mermaid";
import type { SourceOrigin } from "../../model/types/source-origin";
import { readJoinedConfig } from "../config/read-config-file";
import { DEFAULT_MERMAID_PLAYBACK, parseMermaidConfig } from "./parse-mermaid-config";

/** Largest diagram source the viewer renders. */
export const MAX_MERMAID_SOURCE_CHARACTERS = 50_000;

const DIAGRAM_FILE = /\.(mmd|mermaid)$/i;
/** A configuration of a diagram: a script needs no `.config` in its name, since a diagram is never one. */
const CONFIG_FILE = /\.(json|js|mjs|ts|txt|ini)$/i;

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

/** The document with its diagram, and where that is kept; a diagram too large to show is not shown. */
function withSource(document: MermaidDocument, source: string, origin: SourceOrigin): MermaidDocument {
  if (source.length <= MAX_MERMAID_SOURCE_CHARACTERS) return { ...document, source, origin };
  return { ...document, source: "", issues: [...document.issues, `the diagram is larger than ${MAX_MERMAID_SOURCE_CHARACTERS} characters`] };
}

async function loadConfiguredDocument(path: string, readText: MermaidTextReader): Promise<MermaidDocument> {
  const file = await readJoinedConfig(path, readText);
  const fileName = file.name;
  if ("issue" in file) return emptyDocument(fileName, [file.issue]);
  const config = parseMermaidConfig(file.raw);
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
  if (config.source) return withSource(document, config.source, { path, kind: "inline" });
  if (!config.diagram) return document;
  const diagramPath = resolveDiagramPath(path, config.diagram);
  if (!diagramPath) {
    return { ...document, issues: [...document.issues, `${fileName}: "diagram" must name a .mmd file in the folder of the configuration`] };
  }
  const source = await readText(diagramPath);
  if (source === null) return { ...document, issues: [...document.issues, `the file "${diagramPath}" could not be read`] };
  return withSource({ ...document, fileName: baseName(diagramPath) }, source, { path: diagramPath, kind: "file" });
}

/** Loads a diagram route: a `.mmd` file, or a configuration file that names the diagram and its scenarios. */
export async function loadMermaidDocument(path: string, readText: MermaidTextReader): Promise<MermaidDocument> {
  const kind = mermaidFileKind(path);
  if (kind === "config") return loadConfiguredDocument(path, readText);
  const fileName = baseName(path);
  if (kind === undefined) return emptyDocument(fileName, [`"${path}" must be a .mmd, .json, .js, .ts, .txt or .ini file`]);
  const source = await readText(path);
  if (source === null) return emptyDocument(fileName, [`the file "${path}" could not be read`]);
  return withSource(emptyDocument(fileName, []), source, { path, kind: "file" });
}
