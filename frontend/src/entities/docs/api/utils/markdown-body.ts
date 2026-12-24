import type { Nodes } from "hast";
import { Marked, type MarkedExtension } from "marked";
import markedFootnote from "marked-footnote";
import { fromHtml } from "hast-util-from-html";
import { defaultSchema, sanitize, type Schema } from "hast-util-sanitize";
import { toHtml } from "hast-util-to-html";
import { createHeadingSlug, getHeadingText } from "../../lib/markdown/heading-content";
import { applyMarkdownAlerts } from "../../lib/markdown/markdown-alerts";

const markdownSchema: Schema = {
  ...defaultSchema,
  clobber: defaultSchema.clobber?.filter((attribute) => attribute !== "id"),
  strip: [...(defaultSchema.strip ?? []), "style", "iframe", "object", "embed", "textarea", "xmp"],
  attributes: {
    ...defaultSchema.attributes,
    "*": ["align", "alt", "checked", "colSpan", "dir", "height", "id", "lang", "open", "rowSpan", "start", "title", "width"],
    h2: [],
  },
};

const createParser = (): Marked => new Marked({
  gfm: true,
  breaks: false,
  renderer: {
    heading({ tokens, depth }) {
      const content = this.parser.parseInline(tokens);
      const id = createHeadingSlug(getHeadingText(content)) || "heading";
      return `<h${depth} id="${id}">${content}</h${depth}>\n`;
    },
  },
}).use(markedFootnote());

/** What a page that does more with a document than show it has written on the elements of its HTML. */
export interface MarkdownMarks {
  /** The attributes the marks are, as the tree of the HTML names them: `dataBlock` for `data-block`. */
  attributes: readonly string[];
  /** Writes the marks. The value of each starts with `key`, which tells it from one a document writes for itself. */
  extension: (key: string) => MarkedExtension;
}

/** The start of the marks written in this visit: no document knows it. */
const createMarkKey = (): string => `${[...crypto.getRandomValues(new Uint32Array(2))].map(part => part.toString(36)).join("")}:`;

/** Leaves the marks this page wrote, without what tells them, and takes away the ones the document wrote. */
function settleMarks(node: Nodes, attributes: readonly string[], key: string): void {
  if (node.type === "element") {
    for (const attribute of attributes) {
      const value = node.properties[attribute];
      if (typeof value === "string" && value.startsWith(key)) node.properties[attribute] = value.slice(key.length);
      else delete node.properties[attribute];
    }
  }
  if ("children" in node) node.children.forEach(child => settleMarks(child, attributes, key));
}

/** Adds id attributes to h1-h6 that lack them, for TOC anchor links */
function addHeadingIds(html: string): string {
  let output = "";
  let previousEnd = 0;
  for (const match of html.matchAll(/<h([1-6])([^>]*)>([\s\S]*?)<\/h\1>/gi)) {
    const [heading, level, attributes, content] = match;
    const start = match.index ?? 0;
    output += html.slice(previousEnd, start);
    if (/(?:^|\s)id\s*=/i.test(attributes)) output += heading;
    else {
      const id = createHeadingSlug(getHeadingText(content)) || "heading";
      output += `<h${level}${attributes} id="${id}">${content}</h${level}>`;
    }
    previousEnd = start + heading.length;
  }
  return output + html.slice(previousEnd);
}

/** Reads the HTML of a document again and writes it with nothing a page may not run. */
function toSafeHtml(html: string, marks?: MarkdownMarks, key = ""): string {
  const attributes = marks?.attributes ?? [];
  const schema: Schema = marks
    ? { ...markdownSchema, attributes: { ...markdownSchema.attributes, "*": [...(markdownSchema.attributes?.["*"] ?? []), ...attributes] } }
    : markdownSchema;
  const tree = fromHtml(addHeadingIds(html), { fragment: true });
  // Alerts are marked after sanitizing: their attributes are written here, never taken from the document.
  const safe = sanitize(tree, schema);
  if (marks) settleMarks(safe, attributes, key);
  if (safe.type === "root") applyMarkdownAlerts(safe);
  return toHtml(safe, { characterReferences: { useNamedReferences: true } });
}

/** A renderer of its own for a page that marks what it draws. The HTML of the sites has no mark. */
export function createMarkedRenderer(marks: MarkdownMarks): (markdown: string) => string {
  const key = createMarkKey();
  const parser = createParser().use(marks.extension(key));
  return markdown => toSafeHtml(parser.parse(markdown, { async: false }), marks, key);
}

const markdownParser = createParser();

export function renderMarkdownBody(markdown: string): string {
  return toSafeHtml(markdownParser.parse(markdown, { async: false }));
}
