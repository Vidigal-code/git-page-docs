import type { XmlElement } from "@gitpagedocs/tools/config-format";

/** Keys whose value is text, written as a child element or as an attribute of the root. */
const TEXT_KEYS = ["title", "description", "language", "file", "source", "input", "output"] as const;

function child(element: XmlElement, name: string): XmlElement | undefined {
  return element.children.find((candidate) => candidate.name === name);
}

function childrenNamed(element: XmlElement, name: string): XmlElement[] {
  return element.children.filter((candidate) => candidate.name === name);
}

/** A value written as a child element, or else as an attribute. */
function valueOf(element: XmlElement, name: string): string | undefined {
  return child(element, name)?.text ?? element.attributes[name];
}

function numberOf(element: XmlElement, name: string): number | undefined {
  const value = valueOf(element, name);
  return value === undefined ? undefined : Number(value.trim() || Number.NaN);
}

/** `3`, `true` and `"text"` read as in JSON; anything else is the text itself. */
function variableValue(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function withDefined(entries: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(entries).filter(([, value]) => value !== undefined));
}

function stepOf(step: XmlElement): Record<string, unknown> {
  const variables = childrenNamed(step, "variable");
  const frames = childrenNamed(step, "frame");
  return withDefined({
    line: numberOf(step, "line"),
    variables: variables.length > 0 ? Object.fromEntries(variables.map((variable) => [variable.attributes.name ?? "", variableValue(variable.text.trim())])) : undefined,
    stack: frames.length > 0 ? frames.map((frame) => frame.text.trim()) : undefined,
    output: child(step, "output")?.text,
    note: valueOf(step, "note"),
  });
}

function debugOf(debug: XmlElement): Record<string, unknown> {
  const breakpoints = childrenNamed(debug, "breakpoint");
  const steps = childrenNamed(debug, "step");
  return withDefined({
    stepDurationMs: numberOf(debug, "stepDurationMs"),
    breakpoints: breakpoints.length > 0 ? breakpoints.map((breakpoint) => Number((breakpoint.attributes.line ?? breakpoint.text).trim() || Number.NaN)) : undefined,
    steps: steps.length > 0 ? steps.map(stepOf) : undefined,
  });
}

/**
 * The configuration an `.xml` file describes, with the same keys as the `.json`
 * one: text keys are child elements or attributes of the root, and `<debug>`
 * holds `<breakpoint line="5"/>` and `<step line="5">` elements, each step with
 * its `<variable name="n">3</variable>`, `<frame>`, `<output>` and `<note>`.
 */
export function codeConfigFromXml(root: XmlElement): Record<string, unknown> {
  const debug = child(root, "debug");
  return withDefined({
    ...Object.fromEntries(TEXT_KEYS.map((key) => [key, valueOf(root, key)])),
    debug: debug && debugOf(debug),
  });
}
