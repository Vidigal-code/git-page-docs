import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

/** A stylesheet with every rule at the start of a line of its own, the first one too. */
const read = (file: string): string => `\n${readFileSync(path.resolve(file), "utf8").replaceAll("\r\n", "\n")}`;
const SHELL_SHEET = read("frontend/src/widgets/docs-shell/docs-shell.module.css");
const STUDIO_SHEET = read("frontend/src/page-slices/create-docs/ui/studio.module.css");

/** The room a page that hosts the documentation keeps under it, which the documentation leaves free. */
const INSET = "var(--docs-shell-bottom-inset, 0px)";

/** What the first rule of a selector sets, by the name of each property. */
function ruleOf(sheet: string, selector: string): Record<string, string> {
  const start = sheet.indexOf(`\n${selector} {`);
  if (start < 0) throw new Error(`No rule for ${selector}`);
  const body = sheet.slice(sheet.indexOf("{", start) + 1, sheet.indexOf("}", start)).replaceAll(/\/\*[\s\S]*?\*\//g, "");
  return Object.fromEntries(body.split(";").map((line) => {
    const colon = line.indexOf(":");
    return [line.slice(0, colon).trim(), line.slice(colon + 1).trim()];
  }).filter(([name]) => name));
}

describe("the documentation under the bar of a page that hosts it", () => {
  it.each([
    [".wrapper", "min-height"],
    [".contentArea", "min-height"],
    [".sidebar", "height"],
    [".collapsedNavRail", "height"],
  ])("ends above that bar: %s leaves its room free", (selector, property) => {
    expect(ruleOf(SHELL_SHEET, selector)[property]).toContain(`- ${INSET}`);
  });

  it("is as tall as the screen where no page hosts it", () => {
    // The room starts at nothing: a site is drawn as it was.
    expect(SHELL_SHEET).not.toMatch(/--docs-shell-bottom-inset\s*:/);
  });

  it("is told by the studio how much room its bar takes", () => {
    const live = ruleOf(STUDIO_SHEET, ".live");
    expect(live["--docs-shell-bottom-inset"]).toBe("var(--studio-dock-space)");
    // The same room is kept under the page, so the end of a long one is read above the bar too.
    expect(live["padding-bottom"]).toBe("var(--studio-dock-space)");
  });
});
