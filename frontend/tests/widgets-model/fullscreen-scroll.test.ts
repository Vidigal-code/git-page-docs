import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const SHELL_SHEET = readFileSync(path.resolve("frontend/src/widgets/docs-shell/docs-shell.module.css"), "utf8").replaceAll("\r\n", "\n");

/** What the first rule of a selector sets, by the name of each property. A rule is found at the start of a line: inside no rule of a width. */
function ruleOf(sheet: string, selector: string): Record<string, string> {
  const start = sheet.indexOf(`\n${selector} {`);
  if (start < 0) throw new Error(`No rule for ${selector}`);
  const body = sheet.slice(sheet.indexOf("{", start) + 1, sheet.indexOf("}", start));
  return Object.fromEntries(body.split(";").map((line) => line.split(":").map((part) => part.trim())).filter((pair) => pair.length === 2));
}

describe("a container that fills the screen", () => {
  it("is the only thing that scrolls up and down at every width: the page under it stays still", () => {
    const lock = ruleOf(SHELL_SHEET, ":global(html):has(.contentContainerFullscreen),\n:global(body):has(.contentContainerFullscreen)");
    expect(lock["overflow-y"]).toBe("hidden");
  });

  it("says so in one place: no rule of a width repeats it", () => {
    expect(SHELL_SHEET.split(":global(html):has(.contentContainerFullscreen)")).toHaveLength(2);
  });
});
