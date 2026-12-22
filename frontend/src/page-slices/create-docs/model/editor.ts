import type { ContentTypeId } from "@gitpagedocs/tools/config-format";
import type { Part, PartDocument } from "./parts";
import { format, type JsonValue } from "./project";

/** The sheet that holds the value of a part. */
export const VALUE_SHEET = "value";

/** What an editor opens on: the options of a part, or what the part shows. */
export type SheetKind = "options" | "content";

/** Where a container that shows no file of its own keeps what it shows, among its options. */
const CONTENT_FIELDS: Readonly<Partial<Record<ContentTypeId, string>>> = { video: "video", audio: "audio", pdf: "pdf", "source-viewer": "sourceViewer", html: "url" };

/** The option of a container that says what it shows, for a type that keeps that among its options; empty for any other. */
export const contentField = (type: ContentTypeId): string => CONTENT_FIELDS[type] ?? "";

/** One thing of a part that is edited on its own: its value, or one of its files. */
export interface Sheet {
  /** `VALUE_SHEET`, or the path of a file. */
  id: string;
  /** The language a file is written in; empty for the value and for a file on its own. */
  language: string;
  /** What the form edits; a file of plain text has none. */
  value?: JsonValue;
  /** What is written: the JSON of the value, or the text of the file. */
  text: string;
  /** Why the text is not the JSON it has to be; empty when it can be saved. */
  error: string;
}

type Parsed = { value: JsonValue } | { error: string };

function parse(text: string): Parsed {
  try {
    return { value: JSON.parse(text) as JsonValue };
  } catch (reason) {
    return { error: reason instanceof Error ? reason.message : String(reason) };
  }
}

function documentSheet({ path, language, text }: PartDocument): Sheet {
  const sheet: Sheet = { id: path, language, text, error: "" };
  if (!/\.json$/i.test(path)) return sheet;
  const parsed = parse(text);
  // A file that is not the JSON its name says is edited as the text it is, for its user to repair.
  return "value" in parsed ? { ...sheet, value: parsed.value } : sheet;
}

/** What is edited of a part, each on a sheet of its own: its value first, then its files. */
export function openSheets(part: Part): Sheet[] {
  const value: Sheet[] = part.value === undefined ? [] : [{ id: VALUE_SHEET, language: "", value: part.value, text: format(part.value), error: "" }];
  return [...value, ...part.documents.map(documentSheet)];
}

/**
 * The sheet an editor opens on. What a part shows is its file in the language
 * being read, or else the first of its files; a part with no file keeps what
 * it shows among its options.
 */
export function openingSheet(sheets: readonly Sheet[], kind: SheetKind, language: string): string {
  const documents = sheets.filter(sheet => sheet.id !== VALUE_SHEET);
  if (kind === "options" || documents.length === 0) return sheets[0].id;
  return (documents.find(sheet => sheet.language === language) ?? documents[0]).id;
}

/** A sheet after its form changed its value: its text is that value. */
export function withSheetValue(sheet: Sheet, value: JsonValue): Sheet {
  return { ...sheet, value, text: format(value), error: "" };
}

/** A sheet after its text was typed in. A sheet with a value keeps the last one that could be read, and says why the text cannot. */
export function withSheetText(sheet: Sheet, text: string): Sheet {
  if (sheet.value === undefined) return { ...sheet, text };
  const parsed = parse(text);
  return "value" in parsed ? { ...sheet, text, value: parsed.value, error: "" } : { ...sheet, text, error: parsed.error };
}

/** Whether every sheet can be saved as it is. */
export function canSave(sheets: readonly Sheet[]): boolean {
  return sheets.every(sheet => sheet.error === "");
}

/** The part as its sheets leave it. */
export function closeSheets(part: Part, sheets: readonly Sheet[]): Part {
  const byId = new Map(sheets.map(sheet => [sheet.id, sheet]));
  return {
    value: part.value === undefined ? undefined : byId.get(VALUE_SHEET)?.value ?? part.value,
    documents: part.documents.map(document => ({ ...document, text: byId.get(document.path)?.text ?? document.text })),
  };
}
