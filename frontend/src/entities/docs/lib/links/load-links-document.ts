import type { LinksDocument } from "../../model/types/links";
import { DEFAULT_CARD_PAGE_SIZE, resolveCardColumns } from "../config/card-list-reader";
import { readConfigFile, type ConfigTextReader } from "../config/read-config-file";
import { linksConfigFromXml } from "./links-config-xml";
import { parseLinksConfig } from "./parse-links-config";

function failed(issue: string): LinksDocument {
  return { columns: resolveCardColumns(0), pageSize: DEFAULT_CARD_PAGE_SIZE, items: [], issues: [issue] };
}

/** Loads a links route: a configuration that names the addresses, what is said about each and how its button looks. */
export async function loadLinksDocument(path: string, readText: ConfigTextReader): Promise<LinksDocument> {
  const file = await readConfigFile(path, readText, linksConfigFromXml);
  if ("issue" in file) return failed(file.issue);
  const { columns, issues, ...config } = parseLinksConfig(file.raw);
  return { ...config, columns: columns ?? resolveCardColumns(config.items.length), issues: issues.map((issue) => `${file.name}: ${issue}`) };
}
