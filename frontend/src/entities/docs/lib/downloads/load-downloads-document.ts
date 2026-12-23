import type { DownloadItem, DownloadsDocument } from "../../model/types/downloads";
import { placesLeft } from "../config/card-list-reader";
import { WEB_ADDRESS, baseName, readConfigFile, resolveConfigRelativePath, type ConfigTextReader, type ConfigUrlResolver } from "../config/read-config-file";
import { downloadsConfigFromXml } from "./downloads-config-xml";
import { DEFAULT_DOWNLOAD_PAGE_SIZE, parseDownloadsConfig, resolveDownloadColumns, type ParsedDownloadItem } from "./parse-downloads-config";

const FALLBACK_FILE_NAME = "download";

export type DownloadsTextReader = ConfigTextReader;
export type DownloadUrlResolver = ConfigUrlResolver;
/** Path of a file named by a downloads configuration; only a file inside the folder of the configuration is accepted. */
export const resolveDownloadPath = resolveConfigRelativePath;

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
  const file = await readConfigFile(path, readText, downloadsConfigFromXml);
  if ("issue" in file) return failed(file.issue);
  const { name: configName, raw } = file;
  const config = parseDownloadsConfig(raw);
  const issues = [...config.issues];
  const context: ItemContext = { configPath: path, resolveUrl, issues };
  const kept = config.items.flatMap((parsed, index) => {
    // The place of a file is the one of its entry in the list as it is written, whatever was left out before it.
    const place = config.places?.[index] ?? index;
    const item = itemOf(parsed, `items[${place}]`, context);
    return item ? [{ item, place }] : [];
  });
  const items = kept.map(({ item }) => item);
  const columns = config.columns ?? resolveDownloadColumns(items.length);
  const document: DownloadsDocument = { columns, pageSize: config.pageSize, items, issues: issues.map((issue) => `${configName}: ${issue}`) };
  const places = placesLeft(kept.map(({ place }) => place));
  if (places) document.places = places;
  if (config.title) document.title = config.title;
  if (config.description) document.description = config.description;
  return document;
}
