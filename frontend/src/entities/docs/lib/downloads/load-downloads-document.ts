import type { DownloadItem, DownloadsDocument } from "../../model/types/downloads";
import { ConfigModuleError, parseConfigModule, parseConfigXml } from "../mermaid/parse-config-module";
import { downloadsConfigFromXml } from "./downloads-config-xml";
import { DEFAULT_DOWNLOAD_PAGE_SIZE, parseDownloadsConfig, resolveDownloadColumns, type ParsedDownloadItem } from "./parse-downloads-config";

/** A downloads route points to a configuration: `.json`, `.xml`, `.config.js`, `.config.mjs` or `.config.ts`. */
const CONFIG_FILE = /\.(?:json|xml|config\.(?:js|mjs|ts))$/i;
const XML_FILE = /\.xml$/i;
const WEB_ADDRESS = /^https?:\/\//i;
const ANY_SCHEME = /^[a-z][a-z\d+.-]*:/i;
const FALLBACK_FILE_NAME = "download";

/** Reads one repository text file; `null` when it does not exist or cannot be read. */
export type DownloadsTextReader = (path: string) => Promise<string | null>;
/** The address a repository path or a web address is fetched from; empty when it is not one the viewer may open. */
export type DownloadUrlResolver = (path: string) => string;

/** Last part of a path or an address that is not empty, without its query. */
function baseName(path: string): string {
  return path.split(/[?#]/)[0].split("/").reduce((last, segment) => segment || last, "");
}

/**
 * Path of a file named by a configuration, resolved against the folder of the
 * configuration. Only a file inside that folder tree is accepted.
 */
export function resolveDownloadPath(configPath: string, file: string): string | undefined {
  const normalized = file.trim().replaceAll("\\", "/").replace(/^\.\//, "");
  const segments = normalized.split("/");
  const escapes = ANY_SCHEME.test(normalized) || normalized.startsWith("/") || segments.some((segment) => segment === ".." || segment === "");
  if (escapes) return undefined;
  const folder = configPath.includes("/") ? configPath.slice(0, configPath.lastIndexOf("/") + 1) : "";
  return `${folder}${normalized}`;
}

/** A name safe to save a file with: the last part of what was written, without path separators. */
function safeFileName(name: string | undefined, fallback: string): string {
  const cleaned = (name ?? "").replaceAll("\\", "/").split("/").pop()?.trim();
  return cleaned || fallback || FALLBACK_FILE_NAME;
}

interface ItemContext {
  configPath: string;
  resolveUrl: DownloadUrlResolver;
  issues: string[];
}

function itemOf(parsed: ParsedDownloadItem, name: string, context: ItemContext): DownloadItem | undefined {
  const source = parsed.url ?? parsed.file ?? "";
  if (parsed.url && !WEB_ADDRESS.test(parsed.url)) {
    context.issues.push(`"${name}.url" must be an http or https address`);
    return undefined;
  }
  const path = parsed.url ?? resolveDownloadPath(context.configPath, source);
  const url = path ? context.resolveUrl(path) : "";
  if (!url) {
    context.issues.push(`"${name}.${parsed.url ? "url" : "file"}" must name a file in the folder of the configuration or a web address`);
    return undefined;
  }
  const item: DownloadItem = { url, fileName: safeFileName(parsed.fileName, baseName(source)), button: parsed.button };
  if (parsed.title) item.title = parsed.title;
  if (parsed.description) item.description = parsed.description;
  if (parsed.size) item.size = parsed.size;
  return item;
}

function failed(issue: string): DownloadsDocument {
  return { columns: resolveDownloadColumns(0), pageSize: DEFAULT_DOWNLOAD_PAGE_SIZE, items: [], issues: [issue] };
}

/** Loads a downloads route: a configuration that names the files, what is said about each and how its button looks. */
export async function loadDownloadsDocument(path: string, readText: DownloadsTextReader, resolveUrl: DownloadUrlResolver): Promise<DownloadsDocument> {
  const configName = baseName(path);
  if (!CONFIG_FILE.test(configName)) return failed(`"${path}" must be a configuration (.json, .xml, .config.js, .config.ts)`);
  const text = await readText(path);
  if (text === null) return failed(`the file "${path}" could not be read`);
  let raw: unknown;
  try {
    raw = XML_FILE.test(configName) ? downloadsConfigFromXml(parseConfigXml(text, configName)) : parseConfigModule(text, configName);
  } catch (error) {
    if (!(error instanceof ConfigModuleError)) throw error;
    return failed(`${configName}: ${error.message}`);
  }
  const config = parseDownloadsConfig(raw);
  const issues = [...config.issues];
  const context: ItemContext = { configPath: path, resolveUrl, issues };
  const items = config.items.flatMap((item, index) => itemOf(item, `items[${index}]`, context) ?? []);
  const columns = config.columns ?? resolveDownloadColumns(items.length);
  const document: DownloadsDocument = { columns, pageSize: config.pageSize, items, issues: issues.map((issue) => `${configName}: ${issue}`) };
  if (config.title) document.title = config.title;
  if (config.description) document.description = config.description;
  return document;
}
