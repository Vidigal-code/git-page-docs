import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const CLI_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PUBLISHED: string[] = JSON.parse(fs.readFileSync(path.join(CLI_ROOT, "package.json"), "utf8")).files;
const SOURCE = /\.(ts|mts|mjs|js)$/;
const RELATIVE_IMPORT = /(?:from\s+|import\s*\(\s*|import\s+|require\(\s*)["'](\.{1,2}\/[^"']+)["']/g;

function sourcesOf(entry: string): string[] {
  const full = path.join(CLI_ROOT, entry);
  if (!fs.existsSync(full)) return [];
  if (fs.statSync(full).isFile()) return SOURCE.test(entry) ? [full] : [];
  return fs.readdirSync(full, { recursive: true, encoding: "utf8" })
    .filter((file) => SOURCE.test(file) && !file.split(path.sep).includes("node_modules"))
    .map((file) => path.join(full, file));
}

/** The entry of the package's `files` that a path of the CLI belongs to. */
function publishedEntryOf(file: string): string {
  return path.relative(CLI_ROOT, file).split(path.sep)[0];
}

describe("published package", () => {
  it("contains every file its own sources import", () => {
    const leftOut = new Set<string>();
    for (const source of PUBLISHED.filter((entry) => entry !== "prebuilt").flatMap(sourcesOf)) {
      for (const [, specifier] of fs.readFileSync(source, "utf8").matchAll(RELATIVE_IMPORT)) {
        const target = path.resolve(path.dirname(source), specifier);
        if (path.relative(CLI_ROOT, target).startsWith("..")) continue;
        const entry = publishedEntryOf(target);
        if (!PUBLISHED.includes(entry) && !PUBLISHED.includes(path.relative(CLI_ROOT, target))) leftOut.add(entry);
      }
    }
    expect([...leftOut]).toEqual([]);
  });
});
