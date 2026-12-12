import type { XmlElement } from "@gitpagedocs/tools/config-format";

const BOOLEANS: Readonly<Record<string, boolean>> = { true: true, false: false };

export function child(element: XmlElement, name: string): XmlElement | undefined {
  return element.children.find((candidate) => candidate.name === name);
}

export function childrenOf(element: XmlElement, name: string): XmlElement[] {
  return element.children.filter((candidate) => candidate.name === name);
}

/** A value written as a child element, or else as an attribute. */
export function valueOf(element: XmlElement, name: string): string | undefined {
  return child(element, name)?.text ?? element.attributes[name];
}

export function textsOf(element: XmlElement, keys: readonly string[]): Record<string, string | undefined> {
  return Object.fromEntries(keys.map((key) => [key, valueOf(element, key)]));
}

export function withDefined(entries: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(entries).filter(([, value]) => value !== undefined));
}

/** `true` and `false` as booleans; anything else stays text, so the reader of the configuration tells the problem. */
export function booleanOf(text: string | undefined): boolean | string | undefined {
  return text === undefined ? undefined : BOOLEANS[text.trim()] ?? text;
}

export function numberOf(text: string | undefined): number | undefined {
  return text === undefined ? undefined : Number(text.trim() || Number.NaN);
}
