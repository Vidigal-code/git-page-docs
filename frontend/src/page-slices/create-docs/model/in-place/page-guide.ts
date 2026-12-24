import type { HeadingItem } from "@/entities/docs";
import { markdownToHtml, prepareMarkdownGuide } from "@/entities/docs/markdown";
import { pageBlocks } from "../arrangement";
import { projectLanguages, type ContainerRef } from "../containers";
import type { JsonObject, Project } from "../project";
import { toldOptions, withEveryOption, withOwnOption, type ShownContainer } from "./container-options";
import type { SettingReach } from "./page-settings";
import { containerText } from "./page-texts";

/** The tags the guide of a text takes unless its page says others. */
const HEADING_TAGS = ["h1", "h2", "h3", "h4", "h5", "h6"] as const;
/** The other tags that make an entry worth going to, offered where a text has them. */
const OTHER_TAGS = ["summary", "table", "pre", "blockquote", "img", "strong"] as const;
const TAGS = "routeGuideTags";
const KEPT_ENTRIES = "routeGuideSpecificBrand";

/** A tag the guide of a text may take its entries from. */
export interface GuideTag {
  tag: string;
  /** How many the text has. */
  count: number;
  isTaken: boolean;
}

/** An entry the tags of a guide find in its text. */
export interface GuideEntry extends HeadingItem {
  /** Whether the guide shows it. */
  isKept: boolean;
}

const namesIn = (value: unknown): string[] => (Array.isArray(value) ? value.filter((name): name is string => typeof name === "string") : []);

function takenTags(route: JsonObject): string[] {
  return route[TAGS] === undefined ? [...HEADING_TAGS] : namesIn(route[TAGS]).map(tag => tag.trim().toLowerCase());
}

/** The tags the guide of a text takes its entries from, and the ones it could: the headings, and what else the text has. */
export function guideTags(files: Project, text: ShownContainer, language: string): GuideTag[] {
  const html = markdownToHtml(containerText(files, text.container, language) ?? "");
  const counts = new Map<string, number>();
  for (const [, tag] of html.matchAll(/<([a-z][a-z0-9]*)[\s/>]/g)) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  const taken = takenTags(toldOptions(files, text));
  const offered = new Set<string>([...HEADING_TAGS, ...OTHER_TAGS.filter(tag => counts.has(tag)), ...taken]);
  return [...offered].map(tag => ({ tag, count: counts.get(tag) ?? 0, isTaken: taken.includes(tag) }));
}

/** The documentation with a tag taken by the guide of a text, or by every guide, or left out of it. */
export function withGuideTag(files: Project, text: ShownContainer, { tag, isTaken, reach = "page" }: Pick<GuideTag, "tag" | "isTaken"> & { reach?: SettingReach }): Project {
  const others = takenTags(toldOptions(files, text)).filter(other => other !== tag);
  const tags = isTaken ? [...others, tag].sort((one, other) => one.localeCompare(other)) : others;
  // The usual ones are not written: a guide has them while nobody says others.
  const isUsual = tags.join() === HEADING_TAGS.join();
  if (reach === "site") return withEveryOption(files, [TAGS], isUsual ? undefined : tags);
  return withOwnOption(files, text, { path: [TAGS], value: tags, isUsual });
}

/** Every entry some tags find in a text, or its headings when no tags are said. */
const entriesIn = (text: string | undefined, tags?: string[]): HeadingItem[] =>
  (text === undefined ? [] : prepareMarkdownGuide(markdownToHtml(text), { routeGuideBrand: true, routeGuideTags: tags }).headings);

/** The headings of a text by their ids, whatever its guide lists: where a link or a button can go to. */
export const documentHeadings = (files: Project, ref: ContainerRef, language: string): HeadingItem[] => entriesIn(containerText(files, ref, language));

/** The headings of everything a page shows. */
export const pageHeadings = (files: Project, page: number, language: string): HeadingItem[] =>
  pageBlocks(files, page).blocks.filter(({ type }) => type === "md").flatMap(block => documentHeadings(files, block, language));

/** The entries the guide of a text has in a language, and the ones it leaves out. */
export function guideEntries(files: Project, text: ShownContainer, language: string): GuideEntry[] {
  const { [TAGS]: tags, [KEPT_ENTRIES]: kept } = toldOptions(files, text);
  const named = namesIn(kept);
  const entries = entriesIn(containerText(files, text.container, language), Array.isArray(tags) ? namesIn(tags) : undefined);
  return entries.map(entry => ({ ...entry, isKept: named.length === 0 || named.includes(entry.id) }));
}

/** Whether two languages write the same entries, each in its own words: the ones at the same place are then the same. */
const isAlike = (one: readonly HeadingItem[], other: readonly HeadingItem[]): boolean =>
  one.length === other.length && one.every(({ level }, position) => level === other[position].level);

/** The id a heading of a page has in each language, which names it its own way. A language whose text has other headings is left out. */
export function headingInLanguages(files: Project, page: number, { language, id }: { language: string; id: string }): Record<string, string> {
  const read = pageHeadings(files, page, language);
  const at = read.findIndex(heading => heading.id === id);
  if (at < 0) return {};
  return Object.fromEntries(projectLanguages(files).flatMap((other) => {
    const written = pageHeadings(files, page, other);
    return isAlike(written, read) ? [[other, written[at].id]] : [];
  }));
}

/**
 * The documentation with an entry kept in the guide of a text, or left out of
 * it. An entry is named by its heading, which each language writes its own
 * way: the one at the same place follows in every language whose text has the
 * same headings, and the guide of any other language stays as it is. The last
 * entry is not left out: a guide with none is hidden, by its own switch.
 */
export function withGuideEntry(files: Project, text: ShownContainer, { language, id, isKept }: Pick<GuideEntry, "id" | "isKept"> & { language: string }): Project {
  const read = guideEntries(files, text, language);
  const at = read.findIndex(entry => entry.id === id);
  if (at < 0 || (!isKept && read.every((entry, position) => position === at || !entry.isKept))) return files;
  const entries = projectLanguages(files).flatMap((other) => {
    const written = guideEntries(files, text, other);
    // A list that names no entry of a language leaves it without a guide; what is changed here leaves it whole.
    const isUnnamed = written.every(entry => !entry.isKept);
    return written.map((entry, position) => ({ ...entry, isKept: position === at && isAlike(written, read) ? isKept : entry.isKept || isUnnamed }));
  });
  const isWhole = entries.every(entry => entry.isKept);
  const kept = isWhole ? [] : [...new Set(entries.filter(entry => entry.isKept).map(entry => entry.id))];
  return withOwnOption(files, text, { path: [KEPT_ENTRIES], value: kept, isUsual: isWhole });
}
