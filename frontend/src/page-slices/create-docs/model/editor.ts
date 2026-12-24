import type { ContentTypeId } from "@gitpagedocs/tools/config-format";
import { isFoundBy } from "./form";
import { layoutProblems, type LayoutProblem } from "./layout-guard";
import type { Part, PartDocument, PartRef } from "./parts";
import { format, type JsonValue } from "./project";

/** The sheet that holds the value of a part. */
export const VALUE_SHEET = "value";

/** What an editor opens on: the options of a part, or what the part shows. */
export type SheetKind = "options" | "content";

/** Where a container that shows no file of its own keeps what it shows, among its options. */
const CONTENT_FIELDS: Readonly<Partial<Record<ContentTypeId, string>>> = { video: "video", audio: "audio", pdf: "pdf", "source-viewer": "sourceViewer", html: "url" };

/** The option of a container that says what it shows, for a type that keeps that among its options; empty for any other. */
export const contentField = (type: ContentTypeId): string => CONTENT_FIELDS[type] ?? "";

/** How an editor is asked to open. */
export interface Opening {
  /** The field the form shows alone. */
  field?: string;
  /** What the editor opens on: the options of the part, unless what it shows is asked for. */
  opensOn?: SheetKind;
  /** What was pressed in the page, for the text of a file to open where it says it. */
  at?: readonly PressedText[];
}

/** Something a press on the page landed on, as the page says it, and how far in it the press was. */
export interface PressedText {
  text: string;
  offset: number;
}

/** The least a pressed text has to say for a place to be told by it: one letter is written everywhere. */
const MIN_PRESSED_LENGTH = 2;

/**
 * Where a text says what was pressed in the page it draws: as far in the
 * first of them it has, from the most exact to the least, as the press was.
 * Undefined for a text that says none of them as the page does, as one that
 * marks its words does.
 */
export function placeOf(text: string, pressed: readonly PressedText[]): number | undefined {
  for (const { text: said, offset } of pressed) {
    const at = said.length >= MIN_PRESSED_LENGTH ? text.indexOf(said) : -1;
    if (at >= 0) return at + Math.min(Math.max(offset, 0), said.length);
  }
  return undefined;
}

/**
 * The field the form of a part shows alone when its editor opens. A container
 * with no file of its own keeps what it shows among its options, so that is
 * the field when what it shows is asked for; any other part opens at the field
 * that was asked for. Options with nothing of that field are all shown.
 */
export function openingField(ref: PartRef, part: Part, { field = "", opensOn = "options" }: Opening): string | undefined {
  if (opensOn === "content" && ref.kind === "container" && part.documents.length === 0) return contentField(ref.type);
  const isMissing = opensOn === "options" && part.value !== undefined && !isFoundBy(field.toLowerCase(), "", part.value);
  return field === "" || isMissing ? undefined : field;
}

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

/** Something written on a sheet that would break the layout of the page. */
export interface SheetProblem extends LayoutProblem {
  /** The sheet that says it. */
  sheet: Sheet;
}

/** What one thing of a value is told from another by, wherever its list was moved to. */
const nameOf = ({ path, detail }: LayoutProblem): string => `${path.at(-1)}: ${detail}`;

/**
 * What the edit of a part brought in that would break the layout of the page.
 * What a sheet already said when it was opened is left as it is: it is no
 * reason to refuse what is changed beside it.
 */
export function brokenLayout(opened: readonly Sheet[], sheets: readonly Sheet[]): SheetProblem[] {
  return sheets.flatMap((sheet, position) => {
    const before = opened[position];
    if (sheet.value === undefined || sheet.value === before.value) return [];
    const known = layoutProblems(before.value ?? null).map(nameOf);
    return layoutProblems(sheet.value).flatMap((problem) => {
      const place = known.indexOf(nameOf(problem));
      if (place < 0) return [{ ...problem, sheet }];
      known.splice(place, 1);
      return [];
    });
  });
}

/** The part as its sheets leave it. */
export function closeSheets(part: Part, sheets: readonly Sheet[]): Part {
  const byId = new Map(sheets.map(sheet => [sheet.id, sheet]));
  return {
    value: part.value === undefined ? undefined : byId.get(VALUE_SHEET)?.value ?? part.value,
    documents: part.documents.map(document => ({ ...document, text: byId.get(document.path)?.text ?? document.text })),
  };
}
