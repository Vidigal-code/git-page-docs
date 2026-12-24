import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import type { ThemeTemplate } from "@/entities/docs";
import { toOwnLookCssVars } from "@/entities/docs/lib/theme/own-look";
import { toDocsShellCssVars } from "@/entities/docs/lib/theme/to-css-vars";
import { contrastRatio, relativeLuminance } from "@/shared/lib/color-contrast";

const REPOSITORY = process.cwd();
const TEMPLATES = path.join(REPOSITORY, "gitpagelayouts/templates");
const OFFICIAL = readdirSync(TEMPLATES).filter(name => name.endsWith(".json")).map(name => JSON.parse(readFileSync(path.join(TEMPLATES, name), "utf8")) as ThemeTemplate);
const official = (id: string): ThemeTemplate => structuredClone(OFFICIAL.find(theme => theme.id === id)!);

/** An official theme with something of its own. */
function withOwn(change: (theme: ThemeTemplate) => void, id = "nord-dark"): ThemeTemplate {
  const theme = official(id);
  change(theme);
  return theme;
}

describe("the look a theme has of its own", () => {
  it("is nothing for an official theme that says what the others say: the page is drawn as it always was", () => {
    const different = OFFICIAL.filter(theme => Object.keys(toOwnLookCssVars(theme)).length > 0).map(theme => theme.id);
    expect(different).toEqual(["duet-dark", "duet-light"]);
  });

  it("draws the band the footer of the light duet is described with, with texts that are read on it", () => {
    expect(toOwnLookCssVars(official("duet-light"))).toMatchObject({
      "--theme-footer-background": "#000000", "--theme-footer-border": "1px solid #000000", "--theme-footer-text": "#757575", "--theme-footer-link": "#757575",
      "--theme-font-size-xlarge": "2.25rem", "--theme-select-background": "#EFEFEF",
    });
  });

  it.each<[string, (theme: ThemeTemplate) => void, Record<string, string>]>([
    ["the font", theme => { theme.typography.fontFamily = "Georgia, serif"; }, { "--theme-font-family": "Georgia, serif" }],
    ["the size of the texts", theme => { theme.typography.fontSize.base = "18px"; }, { "--theme-font-size-base": "18px" }],
    ["the size of the titles", theme => { theme.typography.fontSize.xlarge = "3rem"; }, { "--theme-font-size-xlarge": "3rem", "--theme-heading-2": "calc(1.25rem + (3rem - 1.25rem) / 3)" }],
    ["the height of the header", theme => { theme.components.header!.height = "120px"; }, { "--theme-header-height": "120px" }],
    ["the height of the footer", theme => { theme.components.footer!.height = "90px"; }, { "--theme-footer-height": "90px" }],
    ["the room of a card", theme => { theme.components.card!.padding = "40px"; }, { "--theme-card-padding": "40px", "--theme-card-padding-small": "min(40px, 16px)" }],
    ["the room of a card on two sides", theme => { theme.components.card!.padding = "10px 2rem"; }, { "--theme-card-padding": "10px 2rem", "--theme-card-padding-small": "min(10px, 16px) min(2rem, 16px)" }],
    ["the room of a button", theme => { theme.components.button!.padding = "4px 30px"; }, { "--theme-button-padding": "4px 30px" }],
    ["the room of a list", theme => { theme.components.select!.padding = "4px 44px"; }, { "--theme-select-padding": "4px 44px" }],
    ["where the text of a list stands", theme => { theme.components.select!.textAlign = "left"; }, { "--theme-select-align": "left", "--theme-select-justify": "flex-start" }],
    ["the arrow of a list", theme => { theme.components.select!.iconColor = "#ff0000"; }, { "--theme-select-icon": "#ff0000" }],
    ["the border of a list that is pointed at", theme => { theme.components.select!.hoverBorderColor = "#ff0000"; }, { "--theme-select-hover-border": "#ff0000" }],
    ["the border of a list with the focus", theme => { theme.components.select!.focusBorderColor = "#ff0000"; }, { "--theme-select-focus-border": "#ff0000" }],
    ["the halo of a list with the focus", theme => { theme.components.select!.focusGlow = "0 0 9px red"; }, { "--theme-select-focus-glow": "0 0 9px red" }],
    ["how fast things change", theme => { theme.animations.transitionDuration = "0.6s"; }, { "--theme-transition": "0.6s" }],
    ["titles written letter by letter", theme => { theme.animations.enableTypingEffect = true; }, { "--theme-title-typing": "1.1s" }],
    ["no halo on a dark theme", theme => { theme.animations.enableGlow = false; }, { "--button-glow": "none", "--theme-select-focus-glow": "none" }],
  ])("draws %s when the theme says another one, and nothing else", (_name, change, vars) => {
    expect(toOwnLookCssVars(withOwn(change))).toEqual(vars);
  });

  it("gives a light theme a halo when it asks for one", () => {
    const vars = toOwnLookCssVars(withOwn((theme) => { theme.animations.enableGlow = true; }, "nord-light"));
    expect(vars["--button-glow"]).toContain(official("nord-light").components.button!.hoverGlow);
    expect(vars["--button-glow"]).toContain("var(--primary)");
  });

  it("draws the box of a task as the theme says it as soon as one thing of it is its own", () => {
    const vars = toOwnLookCssVars(withOwn((theme) => { theme.components.checkbox!.borderRadius = "50%"; }));
    expect(vars).toMatchObject({
      "--theme-checkbox-appearance": "none", "--theme-checkbox-content": '""', "--theme-checkbox-radius": "50%", "--theme-checkbox-width": "20px",
      "--theme-checkbox-border": `1px solid ${official("nord-dark").components.checkbox!.borderColor}`, "--theme-checkbox-accent": official("nord-dark").colors.primary, "--theme-checkbox-mark": official("nord-dark").colors.background,
    });
  });

  it("goes with the palette: what was drawn out of the primary color of the theme is nothing of its own while it still is", () => {
    const theme = withOwn((changed) => {
      changed.colors.primary = "#102030";
      const { select, button, checkbox } = changed.components;
      select!.hoverBorderColor = "rgba(16, 32, 48, 0.7)";
      select!.focusBorderColor = "rgba(16,32,48,0.85)";
      select!.focusGlow = "0 0 0 4px rgba(16, 32, 48, 0.18)";
      button!.hoverGlow = "0 0 0 3px rgba(16, 32, 48, 0.18)";
      checkbox!.accentColor = "#102030";
    });
    expect(toOwnLookCssVars(theme)).toEqual({});
  });

  it("leaves out what is not a text, and what a template does not say", () => {
    const theme = withOwn((changed) => {
      (changed.components.header as Record<string, unknown>).height = 120;
      (changed.typography as unknown as Record<string, unknown>).fontSize = "large";
      changed.components.footer = undefined;
      changed.components.checkbox = undefined;
      changed.components.select!.padding = "  ";
    });
    expect(toOwnLookCssVars(theme)).toEqual({});
    expect(toOwnLookCssVars({ id: "x", colors: {}, components: {} } as unknown as ThemeTemplate)).toEqual({});
  });

  it("reaches the page with the rest of what a theme is drawn with", () => {
    const vars = toDocsShellCssVars(withOwn((theme) => { theme.typography.fontFamily = "Georgia, serif"; })) as Record<string, string>;
    expect(vars["--theme-font-family"]).toBe("Georgia, serif");
    expect(vars["--primary"]).toBe(official("nord-dark").colors.primary);
  });

  it("has every variable read by a stylesheet", () => {
    const own = withOwn(({ typography, components, animations }) => {
      Object.assign(typography, { fontFamily: "Georgia", fontSize: { small: "1rem", base: "2rem", medium: "3rem", large: "4rem", xlarge: "5rem" } });
      Object.assign(components.header!, { height: "9px" });
      Object.assign(components.footer!, { height: "9px", backgroundColor: "#010203", borderTop: "2px solid #010203" });
      for (const component of [components.card!, components.button!, components.select!]) component.padding = "9px";
      Object.assign(components.select!, { backgroundColor: "#010203", textAlign: "left", iconColor: "#010203", hoverBorderColor: "#010203", focusBorderColor: "#010203", focusGlow: "0 0 1px #010203" });
      Object.assign(components.checkbox!, { width: "9px" });
      Object.assign(animations, { transitionDuration: "9s", enableTypingEffect: true });
    });
    const styles = readdirSync(path.join(REPOSITORY, "frontend/src"), { recursive: true, encoding: "utf8" }).filter(name => name.endsWith(".css"))
      .map(name => readFileSync(path.join(REPOSITORY, "frontend/src", name), "utf8")).join("\n");
    expect(Object.keys(toOwnLookCssVars(own)).filter(variable => !new RegExp(String.raw`var\(\s*${variable}[,)]`).test(styles))).toEqual([]);
  });
});

describe("the colors a theme gives to what went wrong and to what was done", () => {
  it("are given to the page as it says them, where they are read there", () => {
    const { colors } = official("matrix-dark");
    expect(toDocsShellCssVars(official("matrix-dark"))).toMatchObject({ "--danger": colors.error, "--success": colors.success });
  });
});

describe("the layouts a site wrote with the first versions", () => {
  // What every official theme of 0.0.1 to 0.0.3 said of its lists, whatever its colors were.
  const FIRST_DARK = { backgroundColor: "#0F172A", hoverBorderColor: "rgba(34, 211, 238, 0.7)", focusBorderColor: "rgba(124, 58, 237, 0.8)", focusGlow: "0 0 0 4px rgba(124, 58, 237, 0.18)" };
  const FIRST_LIGHT = { backgroundColor: "#FFFFFF", hoverBorderColor: "rgba(8, 145, 178, 0.7)", focusBorderColor: "rgba(109, 40, 217, 0.8)", focusGlow: "0 0 0 4px rgba(109, 40, 217, 0.15)" };

  it.each([["amber-dark", FIRST_DARK], ["amber-light", FIRST_LIGHT]])("are drawn as they always were (%s)", (id, select) => {
    const theme = official(id);
    Object.assign(theme.components.select!, select);
    expect(toOwnLookCssVars(theme)).toEqual({});
  });

  it("do not take the same color of a list from a theme of today", () => {
    const theme = official("amber-dark");
    theme.components.select!.backgroundColor = "#0F172A";
    expect(toOwnLookCssVars(theme)).toEqual({ "--theme-select-background": "#0F172A" });
  });
});

describe("what went wrong and what was done", () => {
  it("are said in letters that are read on the page of every official theme", () => {
    const contrast = (color: string, surface: string): number => contrastRatio(relativeLuminance(color) ?? 0, relativeLuminance(surface) ?? 0);
    const unread = OFFICIAL.flatMap((theme) => {
      const vars = toDocsShellCssVars(theme) as Record<string, string>;
      return ["--success", "--danger"].flatMap(name => ["--markdown-background", "--markdown-code-background"]
        .filter(surface => vars[name] && contrast(vars[name], vars[surface]) < 4.5).map(surface => `${theme.id} ${name} on ${surface}`));
    });
    expect(unread).toEqual([]);
  });
});
