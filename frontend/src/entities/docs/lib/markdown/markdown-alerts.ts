import type { Element, ElementContent, Root, RootContent } from "hast";

/** Alert kinds of GitHub Flavored Markdown, with the title each one shows. */
export const MARKDOWN_ALERTS = { note: "Note", tip: "Tip", important: "Important", warning: "Warning", caution: "Caution" } as const;

export type MarkdownAlertKind = keyof typeof MARKDOWN_ALERTS;

const MARKER = /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\][^\S\n]*(?:\n|$)/;

function isElement(node: RootContent | ElementContent | undefined, tagName: string): node is Element {
  return node?.type === "element" && node.tagName === tagName;
}

/** The kind a quote starts with (`[!NOTE]` on its first line), taking the marker out of the text. */
function takeMarker(quote: Element): MarkdownAlertKind | undefined {
  const paragraph = quote.children.find((child) => child.type === "element");
  if (!isElement(paragraph, "p")) return undefined;
  const [first] = paragraph.children;
  if (first?.type !== "text") return undefined;
  const match = MARKER.exec(first.value);
  if (!match) return undefined;
  first.value = first.value.slice(match[0].length);
  // A line break written after the marker belongs to it.
  if (!first.value && isElement(paragraph.children[1], "br")) paragraph.children.splice(0, 2);
  const isEmpty = paragraph.children.every((child) => child.type === "text" && !child.value.trim());
  if (isEmpty) quote.children.splice(quote.children.indexOf(paragraph), 1);
  return match[1].toLowerCase() as MarkdownAlertKind;
}

function toAlert(quote: Element, kind: MarkdownAlertKind): void {
  quote.tagName = "div";
  quote.properties = { dataMarkdownAlert: kind };
  quote.children.unshift({
    type: "element",
    tagName: "p",
    properties: { dataMarkdownAlertTitle: "" },
    children: [{ type: "text", value: MARKDOWN_ALERTS[kind] }],
  });
}

function visit(nodes: (RootContent | ElementContent)[]): void {
  for (const node of nodes) {
    if (node.type !== "element") continue;
    const kind = node.tagName === "blockquote" ? takeMarker(node) : undefined;
    if (kind) toAlert(node, kind);
    visit(node.children);
  }
}

/** Turns the quotes that start with `[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]` or `[!CAUTION]` into alerts. */
export function applyMarkdownAlerts(tree: Root): Root {
  visit(tree.children);
  return tree;
}
