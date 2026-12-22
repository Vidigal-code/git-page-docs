import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { SITE_CONFIG_DEFAULTS, modernLayout } from "@/entities/docs";

const SHELL_SHEET = readFileSync(path.resolve("frontend/src/widgets/docs-shell/docs-shell.module.css"), "utf8");

/** What the first rule of a class sets, by the name of each property. */
function ruleOf(sheet: string, selector: string): Record<string, string> {
  const start = sheet.indexOf(`\n${selector} {`);
  if (start < 0) throw new Error(`No rule for ${selector}`);
  const body = sheet.slice(sheet.indexOf("{", start) + 1, sheet.indexOf("}", start));
  return Object.fromEntries(body.split(";").map((line) => line.split(":").map((part) => part.trim())).filter((pair) => pair.length === 2));
}

describe("the proportions of the Modern container style", () => {
  const defaults = SITE_CONFIG_DEFAULTS.containerMode?.modern;
  const classicPage = ruleOf(SHELL_SHEET, ".main");
  const classicHeader = ruleOf(SHELL_SHEET, ".headerInner");

  it("starts with the menu over the page, as the Classic style has it", () => {
    expect(defaults?.menu?.docked).toBe(false);
    expect(modernLayout(undefined)).toEqual({ menuDocked: false, menuOpenOnLoad: true, guideAlignment: "left" });
    expect(modernLayout({})).toMatchObject({ menuDocked: false });
  });

  it("gives what is read the width and the room the Classic style gives it", () => {
    expect(defaults?.page?.contentMaxWidth).toBe(classicPage["max-width"]);
    expect(defaults?.page?.contentPadding).toBe(classicPage.padding);
  });

  it("keeps the header as wide as the Classic one, with the same room at its sides", () => {
    expect(classicHeader["max-width"]).toBe(classicPage["max-width"]);
    const sides = (padding: string): string => padding.split(" ")[1];
    expect(sides(String(defaults?.header?.padding))).toBe(sides(classicHeader.padding));
  });
});

describe("what is hidden from the eye but read aloud", () => {
  const hidden = ruleOf(SHELL_SHEET, ".visuallyHidden");

  it("takes no room past the edges of what holds it, so nothing scrolls sideways for it", () => {
    // Held at the start edge: left where the text would put it, it can stand one pixel past the end of a row.
    expect(hidden["inset-inline-start"]).toBe("0");
    expect(hidden.margin).toBe("-1px 0 0");
  });

  it("is cut out with a property browsers still support", () => {
    expect(hidden["clip-path"]).toBe("inset(50%)");
    expect(hidden.clip).toBeUndefined();
  });
});
