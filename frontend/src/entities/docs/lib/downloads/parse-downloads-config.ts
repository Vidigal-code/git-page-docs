import { DOWNLOAD_BUTTON_WIDTHS, type DownloadButton, type DownloadButtonWidth } from "../../model/types/downloads";
import { ConfigValueReader, isRecord, type ConfigRecord } from "../config/config-value-reader";

export const MAX_DOWNLOAD_COLUMNS = 4;
export const DEFAULT_DOWNLOAD_PAGE_SIZE = 4;
export const MAX_DOWNLOAD_ITEMS = 100;
export const DEFAULT_DOWNLOAD_BUTTON: DownloadButton = { iconVisible: true, width: "full" };

/** One download as its configuration names it: the file is a path beside the configuration or an address. */
export interface ParsedDownloadItem {
  title?: string;
  description?: string;
  size?: string;
  /** Path of the file, relative to the configuration file. */
  file?: string;
  /** Address of a file kept somewhere else. */
  url?: string;
  /** Name the file is saved with; absent to use the name of the file. */
  fileName?: string;
  button: DownloadButton;
}

export interface ParsedDownloadsConfig {
  title?: string;
  description?: string;
  /** Absent to let the number of files decide. */
  columns?: number;
  pageSize: number;
  items: ParsedDownloadItem[];
  issues: string[];
}

/** Reads a downloads configuration: the values every configuration has, and the button and the files of this one. */
class ConfigReader extends ConfigValueReader {
  /** The button under `record.button`: what it leaves out comes from `defaults`. */
  button(record: ConfigRecord, name: string, defaults: DownloadButton): DownloadButton {
    if (record.button === undefined) return defaults;
    const value = this.object(record.button, name);
    if (!value) return defaults;
    return {
      ...defaults,
      iconVisible: this.flag(value, "iconVisible", defaults.iconVisible, `${name}.iconVisible`),
      width: this.choice<DownloadButtonWidth>(value, "width", DOWNLOAD_BUTTON_WIDTHS, defaults.width, `${name}.width`),
      ...this.texts(value, ["label", "icon", "css", "darkCss", "lightCss"], name),
    };
  }

  private item(entry: unknown, name: string, defaults: DownloadButton): ParsedDownloadItem | undefined {
    const value = this.object(entry, name);
    if (!value) return undefined;
    const file = this.text(value, "file", `${name}.file`);
    const url = this.text(value, "url", `${name}.url`);
    if (Boolean(file) === Boolean(url)) {
      this.issues.push(`"${name}" must name its file as "file" or as "url", one of the two`);
      return undefined;
    }
    const item: ParsedDownloadItem = { button: this.button(value, `${name}.button`, defaults), ...this.texts(value, ["title", "description", "size", "fileName"], name) };
    if (file) item.file = file;
    if (url) item.url = url;
    return item;
  }

  items(record: ConfigRecord, defaults: DownloadButton): ParsedDownloadItem[] {
    const value = record.items;
    if (value === undefined) {
      this.issues.push('"items" is required: the list of the files to download');
      return [];
    }
    if (!Array.isArray(value)) {
      this.issues.push('"items" must be a list');
      return [];
    }
    if (value.length > MAX_DOWNLOAD_ITEMS) this.issues.push(`"items" keeps its first ${MAX_DOWNLOAD_ITEMS} files`);
    return value.slice(0, MAX_DOWNLOAD_ITEMS).flatMap((item, index) => this.item(item, `items[${index}]`, defaults) ?? []);
  }
}

/**
 * Cards in one row for a number of files, when the configuration does not say:
 * the rows and the columns stay close to a square (2 for 2 to 4 files, 3 for 5 to 9, 4 beyond).
 */
export function resolveDownloadColumns(fileCount: number): number {
  return Math.min(MAX_DOWNLOAD_COLUMNS, Math.max(1, Math.ceil(Math.sqrt(fileCount))));
}

/** Reads a downloads configuration. Every problem is reported and what is valid is kept. */
export function parseDownloadsConfig(raw: unknown): ParsedDownloadsConfig {
  if (!isRecord(raw)) return { pageSize: DEFAULT_DOWNLOAD_PAGE_SIZE, items: [], issues: ["the configuration must be an object"] };
  const reader = new ConfigReader();
  // The button of the configuration is the default of every file; each file changes what it needs.
  const defaults = reader.button(raw, "button", DEFAULT_DOWNLOAD_BUTTON);
  const columns = reader.count(raw, "columns", MAX_DOWNLOAD_COLUMNS);
  const pageSize = reader.count(raw, "pageSize", MAX_DOWNLOAD_ITEMS) ?? DEFAULT_DOWNLOAD_PAGE_SIZE;
  const config: ParsedDownloadsConfig = { pageSize, items: reader.items(raw, defaults), issues: reader.issues };
  if (columns) config.columns = columns;
  const title = reader.text(raw, "title");
  const description = reader.text(raw, "description");
  if (title) config.title = title;
  if (description) config.description = description;
  return config;
}
