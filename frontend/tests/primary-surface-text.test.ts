import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { expect, it } from "vitest";

const SOURCE_DIRECTORY = path.resolve("frontend/src");
const CSS_RULE = /([^{}]+)\{([^{}]*)\}/g;
const COMMENT = /\/\*[\s\S]*?\*\//g;
const FILLED_WITH_PRIMARY = /(?:^|;)\s*background(?:-color)?:\s*var\(--primary\b[^;]*\)\s*(?:;|$)/;
const TEXT_COLOR = /(?:^|;)\s*color:\s*([^;]+)/;

/** Rules that fill with the primary color and write over it with a color that was not chosen for it. */
function unreadableRules(file: string): string[] {
  const css = readFileSync(path.join(SOURCE_DIRECTORY, file), "utf8").replace(COMMENT, "");
  return [...css.matchAll(CSS_RULE)].flatMap(([, selector, body]) => {
    const color = TEXT_COLOR.exec(body)?.[1];
    const isUnreadable = FILLED_WITH_PRIMARY.test(body) && color !== undefined && !color.startsWith("var(--primary-foreground");
    return isUnreadable ? [`${file} ${selector.trim()}`] : [];
  });
}

it("writes over the primary color with the text color the theme computes for it", () => {
  const files = readdirSync(SOURCE_DIRECTORY, { recursive: true, encoding: "utf8" }).filter((file) => file.endsWith(".css"));
  expect(files.length).toBeGreaterThan(0);
  expect(files.flatMap(unreadableRules)).toEqual([]);
});
