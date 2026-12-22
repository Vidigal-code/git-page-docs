import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { MODERN_STYLE_VARIABLES } from "@/entities/docs";

const SOURCES = path.resolve("frontend/src");
const MODERN_ONLY = /\[data-container-mode="modern"\]|\[data-menu-docked="true"\]/;

interface Reading {
  file: string;
  variable: string;
  /** The selector of the rule the variable is read in. */
  selector: string;
}

/** Every place a stylesheet reads a variable of the Modern style. */
function readings(): Reading[] {
  const files = readdirSync(SOURCES, { recursive: true, encoding: "utf8" }).filter((file) => file.endsWith(".css"));
  return files.flatMap((file) => {
    const sheet = readFileSync(path.join(SOURCES, file), "utf8").replaceAll(/\/\*[\s\S]*?\*\//g, "");
    return [...sheet.matchAll(/var\((--modern-[a-z\d-]+)/g)].map((match) => {
      const open = sheet.lastIndexOf("{", match.index);
      const start = Math.max(sheet.lastIndexOf("}", open - 1), sheet.lastIndexOf("{", open - 1));
      return { file, variable: match[1], selector: sheet.slice(start + 1, open).trim() };
    });
  });
}

describe("the stylesheets of the Modern container style", () => {
  const read = readings();

  it("draw with every setting of the style, and with nothing the style does not set", () => {
    expect([...new Set(read.map((reading) => reading.variable))].sort()).toEqual([...MODERN_STYLE_VARIABLES].sort());
  });

  it("read the settings only where the page is in the Modern style, so the Classic one is left as it is", () => {
    const outside = read.filter((reading) => !MODERN_ONLY.test(reading.selector));
    expect(outside).toEqual([]);
  });
});
