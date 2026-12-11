import type { XmlElement } from "@gitpagedocs/tools/config-format";

const ROOT_TEXT_KEYS = ["title", "description"] as const;
const ITEM_TEXT_KEYS = ["title", "description", "size", "file", "url", "fileName"] as const;
const BUTTON_TEXT_KEYS = ["label", "icon", "width", "css", "darkCss", "lightCss"] as const;
const BOOLEANS: Readonly<Record<string, boolean>> = { true: true, false: false };

function child(element: XmlElement, name: string): XmlElement | undefined {
  return element.children.find((candidate) => candidate.name === name);
}

/** A value written as a child element, or else as an attribute. */
function valueOf(element: XmlElement, name: string): string | undefined {
  return child(element, name)?.text ?? element.attributes[name];
}

function textsOf(element: XmlElement, keys: readonly string[]): Record<string, string | undefined> {
  return Object.fromEntries(keys.map((key) => [key, valueOf(element, key)]));
}

function withDefined(entries: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(entries).filter(([, value]) => value !== undefined));
}

/** `true` and `false` as booleans; anything else stays text, so the reader of the configuration tells the problem. */
function booleanOf(text: string | undefined): boolean | string | undefined {
  return text === undefined ? undefined : BOOLEANS[text.trim()] ?? text;
}

function numberOf(text: string | undefined): number | undefined {
  return text === undefined ? undefined : Number(text.trim() || Number.NaN);
}

function buttonOf(button: XmlElement | undefined): Record<string, unknown> | undefined {
  return button && withDefined({ ...textsOf(button, BUTTON_TEXT_KEYS), iconVisible: booleanOf(valueOf(button, "iconVisible")) });
}

function itemOf(item: XmlElement): Record<string, unknown> {
  return withDefined({ ...textsOf(item, ITEM_TEXT_KEYS), button: buttonOf(child(item, "button")) });
}

/**
 * The configuration an `.xml` file describes, with the same keys as the `.json`
 * one: every text key is a child element or an attribute, `<button>` holds the
 * button of all files or of one, and each `<item>` is one file.
 */
export function downloadsConfigFromXml(root: XmlElement): Record<string, unknown> {
  return withDefined({
    ...textsOf(root, ROOT_TEXT_KEYS),
    columns: numberOf(valueOf(root, "columns")),
    pageSize: numberOf(valueOf(root, "pageSize")),
    button: buttonOf(child(root, "button")),
    items: root.children.filter((candidate) => candidate.name === "item").map(itemOf),
  });
}
