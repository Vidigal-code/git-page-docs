import type { ContainerRef } from "../containers";
import { valueAt, withSettingAt, withoutValueAt, type FieldPath } from "../form";
import { containerPart, documentValue, readPart, writePart, type PartDocument } from "../parts";
import { StudioError, format, isJsonObject, type JsonObject, type JsonValue, type Project } from "../project";

/** Where a text of a page is written: a field of the file its container shows. */
export interface FieldPlace {
  path: string;
  field: FieldPath;
  /** Which of its lines says it, for a field that is drawn one paragraph for each of them. */
  line?: number;
}

/** A field that says a text of a page. */
export interface TextField extends FieldPlace {
  /** Whether the page can go without the text: the name of a card is not left out. */
  isOptional: boolean;
}

/** A text as the page says it, and where to look for it. */
export interface SaidText {
  language: string;
  said: string;
  /** What holds it in the file, when that is known: the card it is on. */
  within?: FieldPath;
}

/** The fields a page draws as they are written. Any other is an address, the name of an icon or something that is chosen, which may say the same as a text. */
const TEXT_KEYS: ReadonlySet<string> = new Set(["title", "description", "label", "eyebrow", "subtitle", "introduction", "text", "caption", "command", "size"]);
/** The ones that name what they are of, which is not drawn without a name. */
const NAME_KEYS: ReadonlySet<string> = new Set(["title", "label"]);
/** The parts of a cover, whose title and text are what stands over what they hold. */
const SECTIONS = "sections";

/** A text as it is read: spaces and breaks of line that follow one another are one space. */
const asRead = (text: string): string => text.replaceAll(/\s+/g, " ").trim();

const documentIn = (files: Project, ref: ContainerRef, language: string): PartDocument | undefined =>
  readPart(files, containerPart(ref)).documents.find(document => document.language === language);

/** Whether a page can go without a text of its file. A section of a cover goes without either of its texts, unless it has nothing else to show. */
function isOptional(holder: JsonObject, field: FieldPath): boolean {
  const key = String(field.at(-1));
  if (field.at(-3) !== SECTIONS) return !NAME_KEYS.has(key);
  return holder.type !== "text" || Boolean(key === "title" ? holder.text : holder.title);
}

type Written = Omit<TextField, "path"> & { text: string };

/** The texts of a value, in the order they are written. */
function textsIn(value: JsonValue, field: FieldPath): Written[] {
  if (Array.isArray(value)) return value.flatMap((item, position) => textsIn(item, [...field, position]));
  if (!isJsonObject(value)) return [];
  return Object.entries(value).flatMap(([key, held]): Written[] => {
    const at = [...field, key];
    if (typeof held !== "string") return textsIn(held, at);
    if (!TEXT_KEYS.has(key)) return [];
    const lines = held.split("\n");
    const isDrawnByLine = lines.filter(line => line.trim()).length > 1;
    // One paragraph of several goes and leaves the others.
    return [{ field: at, text: held, isOptional: isOptional(value, at) }, ...(isDrawnByLine ? lines.map((text, line) => ({ field: at, text, line, isOptional: true })) : [])];
  });
}

/** The field of the file of a container that says a text of its page. Undefined for a text the page says of its own, for one that several fields say, and for a file that is not JSON. */
export function fieldSaying(files: Project, ref: ContainerRef, { language, said, within = [] }: SaidText): TextField | undefined {
  const document = documentIn(files, ref, language);
  const value = document && valueAt(documentValue(document) ?? null, within);
  if (!document || value === undefined || value === null) return undefined;
  const read = asRead(said);
  const [written, ...others] = read ? textsIn(value, within).filter(({ text }) => asRead(text) === read) : [];
  if (!written || others.length > 0) return undefined;
  const { text: _text, ...found } = written;
  return { path: document.path, ...found };
}

/** A text with something else in one of its lines; a line left empty goes, with the space that kept it apart. */
function withLine(text: string, line: number, written: string): string {
  const lines = text.split("\n");
  if (written !== "") return lines.map((said, place) => (place === line ? written : said)).join("\n");
  return lines.filter((_, place) => place !== line).join("\n").replaceAll(/\n{3,}/g, "\n\n").trim();
}

/** The documentation with another text in a field of the file a container shows; a field left with no text is taken out of it. */
export function withFieldText(files: Project, ref: ContainerRef, { path, field, line, text }: FieldPlace & { text: string }): Project {
  const part = readPart(files, containerPart(ref));
  const document = part.documents.find(candidate => candidate.path === path);
  const value = document && documentValue(document);
  if (!document || value === undefined) throw new StudioError("unknownPart", path);
  const before = valueAt(value, field);
  const next = line === undefined || typeof before !== "string" ? text : withLine(before, line, text);
  const written = next === "" ? withoutValueAt(value, field) : withSettingAt(value, field, next);
  const documents = part.documents.map(other => (other === document ? { ...document, text: format(written) } : other));
  return writePart(files, containerPart(ref), { ...part, documents });
}

/** The text of the document a container shows in a language; undefined for a language it has none in. */
export function containerText(files: Project, ref: ContainerRef, language: string): string | undefined {
  return documentIn(files, ref, language)?.text;
}

/** The documentation with another text in the document a container shows in a language. */
export function withContainerText(files: Project, ref: ContainerRef, { language, text }: Pick<PartDocument, "language" | "text">): Project {
  const part = readPart(files, containerPart(ref));
  if (!part.documents.some(document => document.language === language)) throw new StudioError("unknownPart");
  return writePart(files, containerPart(ref), { ...part, documents: part.documents.map(document => (document.language === language ? { ...document, text } : document)) });
}
