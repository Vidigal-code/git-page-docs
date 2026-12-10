import { DOWNLOAD_BUTTON_WIDTHS, type DownloadButton, type DownloadButtonWidth } from "../../model/types/downloads";

export const DEFAULT_DOWNLOAD_COLUMNS = 2;
export const MAX_DOWNLOAD_COLUMNS = 4;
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
  columns: number;
  items: ParsedDownloadItem[];
  issues: string[];
}

type ConfigRecord = Record<string, unknown>;

function isRecord(value: unknown): value is ConfigRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isWidth(value: unknown): value is DownloadButtonWidth {
  return DOWNLOAD_BUTTON_WIDTHS.includes(value as DownloadButtonWidth);
}

/** Reads the values of one configuration and collects what is wrong with them. */
class ConfigReader {
  readonly issues: string[] = [];

  /** Text under `key`, trimmed; undefined when it is absent or empty. Anything else is a problem. */
  text(record: ConfigRecord, key: string, name = key): string | undefined {
    const value = record[key];
    if (value === undefined) return undefined;
    if (typeof value === "string") return value.trim() || undefined;
    this.issues.push(`"${name}" must be text`);
    return undefined;
  }

  columns(record: ConfigRecord): number {
    const value = record.columns;
    if (value === undefined) return DEFAULT_DOWNLOAD_COLUMNS;
    if (Number.isSafeInteger(value) && (value as number) >= 1 && (value as number) <= MAX_DOWNLOAD_COLUMNS) return value as number;
    this.issues.push(`"columns" must be a whole number from 1 to ${MAX_DOWNLOAD_COLUMNS}`);
    return DEFAULT_DOWNLOAD_COLUMNS;
  }

  private iconVisible(record: ConfigRecord, name: string, fallback: boolean): boolean {
    const value = record.iconVisible;
    if (value === undefined) return fallback;
    if (typeof value === "boolean") return value;
    this.issues.push(`"${name}.iconVisible" must be true or false`);
    return fallback;
  }

  private width(record: ConfigRecord, name: string, fallback: DownloadButtonWidth): DownloadButtonWidth {
    const value = record.width;
    if (value === undefined || isWidth(value)) return value ?? fallback;
    this.issues.push(`"${name}.width" must be one of ${DOWNLOAD_BUTTON_WIDTHS.join(", ")}`);
    return fallback;
  }

  /** The button under `record.button`: what it leaves out comes from `defaults`. */
  button(record: ConfigRecord, name: string, defaults: DownloadButton): DownloadButton {
    const value = record.button;
    if (value === undefined) return defaults;
    if (!isRecord(value)) {
      this.issues.push(`"${name}" must be an object`);
      return defaults;
    }
    const button: DownloadButton = { ...defaults, iconVisible: this.iconVisible(value, name, defaults.iconVisible), width: this.width(value, name, defaults.width) };
    for (const key of ["label", "icon", "css", "darkCss", "lightCss"] as const) {
      const text = this.text(value, key, `${name}.${key}`);
      if (text) button[key] = text;
    }
    return button;
  }

  private item(value: unknown, name: string, defaults: DownloadButton): ParsedDownloadItem | undefined {
    if (!isRecord(value)) {
      this.issues.push(`"${name}" must be an object`);
      return undefined;
    }
    const file = this.text(value, "file", `${name}.file`);
    const url = this.text(value, "url", `${name}.url`);
    if (Boolean(file) === Boolean(url)) {
      this.issues.push(`"${name}" must name its file as "file" or as "url", one of the two`);
      return undefined;
    }
    const item: ParsedDownloadItem = { button: this.button(value, `${name}.button`, defaults) };
    if (file) item.file = file;
    if (url) item.url = url;
    for (const key of ["title", "description", "size", "fileName"] as const) {
      const text = this.text(value, key, `${name}.${key}`);
      if (text) item[key] = text;
    }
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

/** Reads a downloads configuration. Every problem is reported and what is valid is kept. */
export function parseDownloadsConfig(raw: unknown): ParsedDownloadsConfig {
  if (!isRecord(raw)) return { columns: DEFAULT_DOWNLOAD_COLUMNS, items: [], issues: ["the configuration must be an object"] };
  const reader = new ConfigReader();
  // The button of the configuration is the default of every file; each file changes what it needs.
  const defaults = reader.button(raw, "button", DEFAULT_DOWNLOAD_BUTTON);
  const config: ParsedDownloadsConfig = { columns: reader.columns(raw), items: reader.items(raw, defaults), issues: reader.issues };
  const title = reader.text(raw, "title");
  const description = reader.text(raw, "description");
  if (title) config.title = title;
  if (description) config.description = description;
  return config;
}
