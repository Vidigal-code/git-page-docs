import type { DownloadButton } from "../../model/types/downloads";
import { CardListReader, DEFAULT_CARD_BUTTON, unreadableCardList, type ParsedCardList } from "../config/card-list-reader";
import { isRecord, type ConfigRecord } from "../config/config-value-reader";

export {
  DEFAULT_CARD_PAGE_SIZE as DEFAULT_DOWNLOAD_PAGE_SIZE,
  MAX_CARD_COLUMNS as MAX_DOWNLOAD_COLUMNS,
  MAX_CARD_ITEMS as MAX_DOWNLOAD_ITEMS,
  resolveCardColumns as resolveDownloadColumns,
} from "../config/card-list-reader";

export const DEFAULT_DOWNLOAD_BUTTON: DownloadButton = DEFAULT_CARD_BUTTON;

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

export type ParsedDownloadsConfig = ParsedCardList<ParsedDownloadItem>;

const ITEMS_WORDING = { listOf: "the files to download", plural: "files" } as const;

/** Reads a downloads configuration: the values every list of cards has, and the file of each card. */
class DownloadsReader extends CardListReader {
  file(entry: ConfigRecord, name: string, defaults: DownloadButton): ParsedDownloadItem | undefined {
    const file = this.text(entry, "file", `${name}.file`);
    const url = this.text(entry, "url", `${name}.url`);
    if (Boolean(file) === Boolean(url)) {
      this.issues.push(`"${name}" must name its file as "file" or as "url", one of the two`);
      return undefined;
    }
    const item: ParsedDownloadItem = { button: this.button(entry, `${name}.button`, defaults), ...this.texts(entry, ["title", "description", "size", "fileName"], name) };
    if (file) item.file = file;
    if (url) item.url = url;
    return item;
  }
}

/** Reads a downloads configuration. Every problem is reported and what is valid is kept. */
export function parseDownloadsConfig(raw: unknown): ParsedDownloadsConfig {
  if (!isRecord(raw)) return unreadableCardList();
  const reader = new DownloadsReader();
  return reader.cardList(raw, (button) => reader.items(raw, ITEMS_WORDING, (entry, name) => reader.file(entry, name, button)));
}
