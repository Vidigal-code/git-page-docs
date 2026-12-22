import { isConfigRecord } from "../config-format/config-part";
import type { JsonContextLink, JsonContextLinkKind } from "./document";

/**
 * `[text](address)` and `![text](address)`, with or without a title after the address.
 * No part reads past the sign that opens the next link, so a text is read once however it is written.
 */
const MARKDOWN_LINK = /(!?)\[([^\][]*)\]\(\s*<?([^\s<>()]+)>?(?:\s[^()]*)?\)/g;
/** An address written as it is. */
const WRITTEN_ADDRESS = /https?:\/\/[^\s<>()[\]"'`]+/g;
/** The signs that end a sentence: an address written in one is followed by them. */
const SENTENCE_PUNCTUATION: ReadonlySet<string> = new Set(".,;:!?");
/** The first address of an HTML element: what it links to or shows. An element ends where the next one opens. */
const HTML_ADDRESS = /<(\w+)\b[^<>]*?\s(?:href|src)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
const WEB_ADDRESS = /^https?:\/\//i;
/** What an address can start with and name nothing a reader can open elsewhere. */
const UNUSABLE_ADDRESS = /^(?:#|javascript:|data:|vbscript:)/i;
const MAX_ADDRESS_LENGTH = 2000;

/** The kind of what an HTML element shows; any other element links to its address. */
const KIND_BY_ELEMENT: Readonly<Record<string, JsonContextLinkKind>> = { img: "image", video: "video", audio: "audio" };
/** The keys that name what a group of settings is about. */
const NAMING_KEYS = ["title", "label", "name"] as const;

export function isWebAddress(value: unknown): value is string {
  return typeof value === "string" && WEB_ADDRESS.test(value);
}

/** An address with what it is called; nothing for a value that is no address a reader can open. */
export function toLink(url: unknown, kind: JsonContextLinkKind, text?: unknown): JsonContextLink[] {
  if (typeof url !== "string") return [];
  const address = url.trim();
  if (address.length === 0 || address.length > MAX_ADDRESS_LENGTH || UNUSABLE_ADDRESS.test(address)) return [];
  const called = typeof text === "string" ? text.trim() : "";
  return [called ? { url: address, text: called, kind } : { url: address, kind }];
}

/** Each address once, as it was first found. */
export function uniqueLinks(links: readonly JsonContextLink[]): JsonContextLink[] {
  const byAddress = new Map<string, JsonContextLink>();
  for (const link of links) {
    if (!byAddress.has(link.url)) byAddress.set(link.url, link);
  }
  return [...byAddress.values()];
}

interface FoundLink {
  at: number;
  links: JsonContextLink[];
}

/** An address without the punctuation of the sentence it ends. */
function withoutSentencePunctuation(address: string): string {
  let end = address.length;
  while (end > 0 && SENTENCE_PUNCTUATION.has(address.charAt(end - 1))) end--;
  return address.slice(0, end);
}

/** The addresses a Markdown text names, in the order it names them: links, pictures and addresses written as they are. */
export function markdownLinks(text: string): JsonContextLink[] {
  const found: FoundLink[] = [];
  for (const match of text.matchAll(MARKDOWN_LINK)) {
    found.push({ at: match.index, links: toLink(match[3], match[1] ? "image" : "link", match[2]) });
  }
  for (const match of text.matchAll(WRITTEN_ADDRESS)) {
    found.push({ at: match.index, links: toLink(withoutSentencePunctuation(match[0]), "link") });
  }
  found.sort((first, second) => first.at - second.at);
  return found.flatMap((entry) => entry.links);
}

/** The addresses the elements of an HTML text link to or show. */
export function htmlLinks(text: string): JsonContextLink[] {
  return [...text.matchAll(HTML_ADDRESS)].flatMap((match) => toLink(match[2] ?? match[3], KIND_BY_ELEMENT[match[1].toLowerCase()] ?? "link"));
}

/** The addresses a configuration names, each one called as the group of settings it is in. */
export function dataLinks(value: unknown, kind: JsonContextLinkKind = "link"): JsonContextLink[] {
  if (Array.isArray(value)) return value.flatMap((item: unknown) => dataLinks(item, kind));
  if (!isConfigRecord(value)) return [];
  const called = NAMING_KEYS.map((key) => value[key]).find((candidate) => typeof candidate === "string");
  return Object.values(value).flatMap((child) => (isWebAddress(child) ? toLink(child, kind, called) : dataLinks(child, kind)));
}
