/**
 * The layouts are written as small files under `gitpagelayouts/source/`: one
 * with the shared values and one per theme family, named by `source/config.json`
 * in `extends`. They are joined into `gitpagelayouts/config.json`, the index
 * every site reads, which stays one complete file so that a site already
 * published keeps reading it.
 */
import fs from "node:fs";
import path from "node:path";
import { resolveConfigExtends } from "./src/config-format/config-extends.ts";
import { LAYOUTS_CONFIG_FILENAME } from "./layouts-config.mjs";

/** Folder of the source files, inside a layouts folder. */
export const LAYOUTS_SOURCE_DIRNAME = "source";

/** A catalog has one file per family, read from disk: far more files than a browser should be asked to fetch. */
const SOURCE_LIMITS = { maxFiles: 2048 };

/** The longest line a group or a list of the index is kept on. */
const INDEX_LINE_WIDTH = 120;
const INDENT = "  ";

const isGroup = (value) => typeof value === "object" && value !== null && !Array.isArray(value);

/** The keys of a group that JSON writes: one whose value is not defined is left out. */
const writtenEntries = (group) => Object.entries(group).filter(([, item]) => item !== undefined);

/** A value in one line, with a space after each comma and each colon. */
function inOneLine(value) {
  if (Array.isArray(value)) return `[${value.map(inOneLine).join(", ")}]`;
  // In a list JSON writes `null` for what it cannot write, as a value that is not defined.
  if (!isGroup(value)) return JSON.stringify(value) ?? "null";
  const entries = writtenEntries(value).map(([key, item]) => `${JSON.stringify(key)}: ${inOneLine(item)}`);
  return entries.length > 0 ? `{ ${entries.join(", ")} }` : "{}";
}

/** A value that starts after `indent` and has `room` characters left on its first line. */
function inLines(value, indent, room) {
  const line = inOneLine(value);
  if (line.length <= room || (!Array.isArray(value) && !isGroup(value))) return line;
  const inner = `${indent}${INDENT}`;
  // One character of each line is kept for the comma after it.
  const within = (lead) => INDEX_LINE_WIDTH - inner.length - lead.length - 1;
  const entries = Array.isArray(value)
    ? value.map((item) => `${inner}${inLines(item, inner, within(""))}`)
    : writtenEntries(value).map(([key, item]) => {
      const name = `${JSON.stringify(key)}: `;
      return `${inner}${name}${inLines(item, inner, within(name))}`;
    });
  const [open, close] = Array.isArray(value) ? "[]" : "{}";
  return `${open}\n${entries.join(",\n")}\n${indent}${close}`;
}

/**
 * The text of an index file: JSON in which a group or a list that fits in one
 * line is written in one line, so that a pair of numbers or a list of colors
 * does not take a line for each value.
 */
export function formatLayoutsIndex(index) {
  return `${inLines(index, "", INDEX_LINE_WIDTH)}\n`;
}

/** The index the source files join to. */
export async function joinLayoutsSource(layoutsRoot) {
  const sourceDir = path.join(layoutsRoot, LAYOUTS_SOURCE_DIRNAME);
  const readText = async (file) => fs.promises.readFile(path.join(sourceDir, file), "utf8").catch((error) => {
    if (error.code === "ENOENT") return null;
    throw error;
  });
  const text = await readText(LAYOUTS_CONFIG_FILENAME);
  if (text === null) throw new Error(`${path.join(sourceDir, LAYOUTS_CONFIG_FILENAME)} was not found`);
  const { config } = await resolveConfigExtends(JSON.parse(text), LAYOUTS_CONFIG_FILENAME, readText, SOURCE_LIMITS);
  return config;
}

/** Writes the joined index to `<layoutsRoot>/config.json`; returns how many layouts it lists. */
export async function writeLayoutsIndex(layoutsRoot) {
  const index = await joinLayoutsSource(layoutsRoot);
  fs.writeFileSync(path.join(layoutsRoot, LAYOUTS_CONFIG_FILENAME), formatLayoutsIndex(index));
  return index.layouts.length;
}
