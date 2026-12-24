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
    [".wrapper", "min-height", "100vh"],
    [".contentArea", "min-height", "100vh"],
    [".collapsedNavRail", "height", "100vh"],
    [".sidebar", "height", "100dvh"],
  ])("goes down to the end of the window, so no strip of the page shows behind that bar: %s", (selector, property, value) => {
    // What ended above the bar looked cut: the background of the page showed under it.
    expect(ruleOf(SHELL_SHEET, selector)[property]).toBe(value);
  });

  it("keeps what its menu holds above that bar, open over the page or at its side", () => {
    expect(ruleOf(SHELL_SHEET, ".sidebar::after").flex).toBe(`0 0 ${INSET}`);
    // At the side of the page the menu is as tall and ends the same way: nothing takes that room away.
    expect(ruleOf(SHELL_SHEET, "  .wrapper[data-menu-docked=\"true\"] .sidebar").height).toBeUndefined();
    expect(SHELL_SHEET).not.toContain(".wrapper[data-menu-docked=\"true\"] .sidebar::after");
  });

  it("keeps what the menu of a narrow screen holds above that bar too, in the drawer it opens as", () => {
    // The drawer is as tall as the window: its last controls were under the bar, out of reach.
    expect(ruleOf(SHELL_SHEET, ".mobileDrawer").height).toBe("100vh");
    expect(ruleOf(SHELL_SHEET, ".mobileDrawer::after")).toMatchObject({ content: "\"\"", flex: `0 0 ${INSET}` });
  });

  it("ends with its footer, which goes down to the end of the window and is read above that bar", () => {
    expect(ruleOf(SHELL_SHEET, ".contentArea > footer::after")).toMatchObject({ content: "\"\"", display: "block", height: INSET });
  });

  it("keeps the end of a page that has no footer above that bar", () => {
    expect(ruleOf(SHELL_SHEET, ".contentArea:not(:has(> footer))::after")).toMatchObject({ content: "\"\"", flex: `0 0 ${INSET}` });
  });

  it("is as tall as the screen where no page hosts it", () => {
    // The room starts at nothing: a site is drawn as it was.
    expect(SHELL_SHEET).not.toMatch(/--docs-shell-bottom-inset\s*:/);
  });

  it("is told by the studio how much room its bar takes, and the studio keeps none of its own under it", () => {
    const live = ruleOf(STUDIO_SHEET, ".live");
    expect(live["--docs-shell-bottom-inset"]).toBe("var(--studio-dock-space)");
    // Room kept under the documentation was a strip of the page behind the bar.
    expect(live["padding-bottom"]).toBeUndefined();
  });

  it("is told how much room the editor of a part takes while it is open under the page", () => {
    const live = ruleOf(STUDIO_SHEET, ".studio[data-editing] .live");
    expect(live["--docs-shell-bottom-inset"]).toBe("var(--studio-sheet-height)");
    expect(live["padding-bottom"]).toBeUndefined();
  });

  it("gives a page that is not drawn yet, or cannot be, the whole window too", () => {
    const state = ruleOf(STUDIO_SHEET, ".state");
    expect(state["min-height"]).toBe("100dvh");
    expect(state["padding-bottom"]).toBe("calc(24px + var(--studio-dock-space))");
  });

  it("stays under the editor of a part with every layer of its own, its open menu included", () => {
    // A menu or a panel the page opens over itself covered the buttons of the editor, which is no longer over everything.
    expect(ruleOf(STUDIO_SHEET, ".studio[data-editing] .live").isolation).toBe("isolate");
    expect(ruleOf(STUDIO_SHEET, ".live").isolation).toBeUndefined();
  });

  it("keeps its whole height where the editor stands at its side", () => {
    const live = ruleOf(STUDIO_SHEET, "  .studio[data-editing] .live");
    expect(live["--docs-shell-bottom-inset"]).toBe("0px");
    expect(live["margin-right"]).toBe("var(--studio-panel-width)");
  });
});

describe("the menu that opens over the documentation", () => {
  it("never pushes the page, in any container style: only the closed rail has a room of its own", () => {
    expect(ruleOf(SHELL_SHEET, ".sidebar").position).toBe("fixed");
    expect(ruleOf(SHELL_SHEET, ".wrapper")["grid-template-columns"]).toBe("28px 1fr");
    // The page has a column as wide as the menu when its site asked for a menu that stands beside it, and for nothing else.
    const besideMenu = [...SHELL_SHEET.matchAll(/([^{}\n]+) \{[^{}]*grid-template-columns:[^;]*menu-width/g)].map(([, selector]) => selector.trim());
    expect(besideMenu).toEqual(['.wrapper[data-menu-docked="true"]:not(.wrapperCollapsed)']);
    // Neither the shell nor the studio moves the page aside for the menu.
    for (const sheet of [SHELL_SHEET, STUDIO_SHEET]) expect(sheet).not.toMatch(/menu-clearance/);
  });

  it("is, in the studio, as wider as the controls beside each of its rows, so no word of a title is broken for them", () => {
    expect(ruleOf(SHELL_SHEET, ".sidebar").width).toBe("var(--docs-shell-menu-width)");
    expect(ruleOf(SHELL_SHEET, ".wrapper")["--docs-shell-menu-width"]).toBe("calc(280px + var(--docs-shell-menu-extra, 0px))");
    expect(ruleOf(SHELL_SHEET, ".wrapper[data-container-mode=\"modern\"]")["--docs-shell-menu-width"]).toBe("calc(var(--modern-menu-width) + var(--docs-shell-menu-extra, 0px))");
    // Two buttons of 30px, the gap between them and the one before them took the room of the title.
    expect(ruleOf(STUDIO_SHEET, ".menuItemEdit").width).toBe("30px");
    expect(ruleOf(STUDIO_SHEET, ".live")["--docs-shell-menu-extra"]).toBe("70px");
    // It stays as wide while a part is edited: the controls leave their room to the titles.
    expect(STUDIO_SHEET.match(/--docs-shell-menu-extra\s*:/g)).toHaveLength(1);
    expect(ruleOf(STUDIO_SHEET, ".studio[data-editing] :is(.controls, .cardControls, .addCard, .menuItemControls)").display).toBe("none");
    // A site puts no control there, so its menu is as it was.
    expect(SHELL_SHEET).not.toMatch(/--docs-shell-menu-extra\s*:/);
  });
});

describe("the bar of the studio", () => {
  it("goes from one side of the window to the other and down to its end, so nothing of the page shows around it", () => {
    const dock = ruleOf(STUDIO_SHEET, ".dock");
    expect(dock).toMatchObject({ position: "fixed", right: "0", bottom: "0", left: "0" });
    // A bar that floated at the middle left the room kept for it showing at its sides and under it: an empty strip of the footer, and of the menu.
    expect(dock.transform).toBeUndefined();
    expect(dock["max-width"]).toBeUndefined();
    expect(dock["border-radius"]).toBeUndefined();
  });

  it("is as tall as the room the documentation keeps for it, which it covers", () => {
    const dock = ruleOf(STUDIO_SHEET, ".dock");
    expect(dock).toMatchObject({ "box-sizing": "border-box", height: "var(--studio-dock-space)", background: "var(--studio-surface)" });
  });

  it("keeps its actions at the middle where they fit, and reachable from the first one where they do not", () => {
    // Auto margins give the room at the sides away when there is none, so a row that scrolls starts at its first action.
    expect(ruleOf(STUDIO_SHEET, ".dockGroup:first-child")["margin-inline-start"]).toBe("auto");
    expect(ruleOf(STUDIO_SHEET, ".dockGroup:last-child")["margin-inline-end"]).toBe("auto");
    expect(ruleOf(STUDIO_SHEET, ".dock")["justify-content"]).toBeUndefined();
  });

  it("says what was done right above the bar, whatever its height", () => {
    expect(ruleOf(STUDIO_SHEET, ".notice").bottom).toBe("calc(var(--studio-dock-space) + 12px)");
  });
});
