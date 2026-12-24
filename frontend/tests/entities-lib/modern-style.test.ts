import { describe, expect, it } from "vitest";
import { MODERN_STYLE_FIELDS, MODERN_STYLE_VARIABLES, SITE_CONFIG_DEFAULTS, modernLayout, toModernCssVars } from "@/entities/docs";

const defaults = SITE_CONFIG_DEFAULTS.containerMode?.modern;

describe("the style variables of the Modern container style", () => {
  it("gives every measure and color of the look a variable, as the site starts with them", () => {
    const vars = toModernCssVars(undefined);
    expect(vars["--modern-header-shadow"]).toBe(defaults?.header?.shadow);
    expect(vars["--modern-page-line-height"]).toBe(String(defaults?.page?.lineHeight));
    expect(vars["--modern-menu-item-alignment"]).toBe("left");
    for (const name of MODERN_STYLE_VARIABLES) expect(vars[name], name).toBeTruthy();
  });

  it("names a variable after the part of the page and the setting, and gives none to what lays the page out", () => {
    expect(MODERN_STYLE_VARIABLES).toContain("--modern-guide-active-font-weight");
    expect(MODERN_STYLE_VARIABLES).toContain("--modern-heading-h1-size");
    expect(MODERN_STYLE_VARIABLES).not.toContain("--modern-menu-docked");
    expect(MODERN_STYLE_VARIABLES).not.toContain("--modern-menu-open-on-load");
    expect(MODERN_STYLE_VARIABLES).not.toContain("--modern-guide-alignment");
    const settings = Object.values(MODERN_STYLE_FIELDS).flatMap((group) => Object.values<string>(group));
    expect(MODERN_STYLE_VARIABLES).toHaveLength(settings.filter((kind) => kind !== "flag" && kind !== "placement").length);
  });

  it("takes what the site sets and leaves the rest as it starts", () => {
    const vars = toModernCssVars({ header: { shadow: "none", padding: "4px 12px" }, page: { lineHeight: 1.8 }, heading: { fontWeight: 800 } });
    expect(vars["--modern-header-shadow"]).toBe("none");
    expect(vars["--modern-header-padding"]).toBe("4px min(12px, 8vw) 4px min(12px, 8vw)");
    expect(vars["--modern-page-line-height"]).toBe("1.8");
    expect(vars["--modern-heading-font-weight"]).toBe("800");
    expect(vars["--modern-header-background"]).toBe(defaults?.header?.background);
  });

  it.each([
    ["a measure worked out by the page", { page: { contentMaxWidth: "calc(100% - 2rem)" } }, "--modern-page-content-max-width", "calc(100% - 2rem)"],
    ["a measure between two limits", { heading: { h1Size: "clamp(2rem, 1rem + 3vw, 3rem)" } }, "--modern-heading-h1-size", "clamp(2rem, 1rem + 3vw, 3rem)"],
    ["no measure at all", { container: { borderWidth: "0" } }, "--modern-container-border-width", "0"],
    ["a color of the palette mixed", { menu: { itemHoverBackground: "color-mix(in srgb, var(--primary) 20%, transparent)" } }, "--modern-menu-item-hover-background", "color-mix(in srgb, var(--primary) 20%, transparent)"],
    ["a color by its code", { link: { color: "#1a7F37" } }, "--modern-link-color", "#1a7F37"],
    ["a color with its opacity", { quote: { borderColor: "rgb(0 0 0 / 0.1)" } }, "--modern-quote-border-color", "rgb(0 0 0 / 0.1)"],
    ["a background that changes along the page", { page: { background: "linear-gradient(180deg, var(--background), var(--card-background))" } }, "--modern-page-background", "linear-gradient(180deg, var(--background), var(--card-background))"],
    ["two shadows, one of them inside", { surface: { shadow: "0 1px 2px 0 rgb(0 0 0 / 0.1), inset 0 0 0 1px red" } }, "--modern-surface-shadow", "0 1px 2px 0 rgb(0 0 0 / 0.1), inset 0 0 0 1px red"],
    ["the names of several typefaces", { page: { fontFamily: "Segoe UI, Roboto, sans-serif" } }, "--modern-page-font-family", "Segoe UI, Roboto, sans-serif"],
    ["a share of the color of an alert", { alert: { tint: "12.5%" } }, "--modern-alert-tint", "12.5%"],
    ["another side for the entries of the menu", { menu: { itemAlignment: "center" } }, "--modern-menu-item-alignment", "center"],
  ])("accepts %s", (_what, settings, name, value) => {
    expect(toModernCssVars(settings)[name]).toBe(value);
  });

  it.each([
    ["a second rule after the value", { header: { shadow: "none; position: fixed" } }, "--modern-header-shadow"],
    ["a file fetched from elsewhere", { page: { background: "url(https://example.com/pixel.png)" } }, "--modern-page-background"],
    ["a function a stylesheet has no use for here", { link: { color: "expression(alert(1))" } }, "--modern-link-color"],
    ["a value that never closes", { page: { contentMaxWidth: "calc(100% - 2rem" } }, "--modern-page-content-max-width"],
    ["a comment left open", { header: { padding: "4px /* 12px" } }, "--modern-header-padding"],
    ["a quoted text", { page: { fontFamily: "\"Segoe UI\", sans-serif" } }, "--modern-page-font-family"],
    ["a value taken from around the page", { container: { radius: "inherit" } }, "--modern-container-radius"],
    ["a number where a measure with its unit is written", { container: { radius: 8 } }, "--modern-container-radius"],
    ["a measure with no unit", { container: { radius: "8" } }, "--modern-container-radius"],
    ["more measures than the four sides", { header: { padding: "1px 2px 3px 4px 5px" } }, "--modern-header-padding"],
    ["a background where a color is asked", { link: { color: "linear-gradient(red, blue)" } }, "--modern-link-color"],
    ["a line height no text is read with", { page: { lineHeight: 0 } }, "--modern-page-line-height"],
    ["a weight no typeface has", { heading: { fontWeight: 1500 } }, "--modern-heading-font-weight"],
    ["a side that does not exist", { menu: { itemAlignment: "middle" } }, "--modern-menu-item-alignment"],
    ["a line under a link that is not one", { link: { decoration: "blink" } }, "--modern-link-decoration"],
    ["a share above the whole", { alert: { tint: "140%" } }, "--modern-alert-tint"],
    ["a text longer than any value", { header: { shadow: `0 1px 2px ${"rgb(0 0 0 / 0.1) ".repeat(40)}` } }, "--modern-header-shadow"],
    ["nothing written", { header: { shadow: "  " } }, "--modern-header-shadow"],
  ])("keeps what the site starts with instead of %s", (_what, settings, name) => {
    expect(toModernCssVars(settings as never)[name]).toBe(toModernCssVars(undefined)[name]);
  });

  it.each([
    ["one room for every side", "64px", "64px min(64px, 8vw) 64px min(64px, 8vw)"],
    ["one above and under, one beside", "1rem 2rem", "1rem min(2rem, 8vw) 1rem min(2rem, 8vw)"],
    ["one above, one beside and one under", "24px 18px 80px", "24px min(18px, 8vw) 80px min(18px, 8vw)"],
    ["each side on its own, with none at the right", "0.25rem 0 0.25rem 1rem", "0.25rem 0 0.25rem min(1rem, 8vw)"],
    ["a room worked out by the page", "1rem calc(2rem + 1vw)", "1rem min(calc(2rem + 1vw), 8vw) 1rem min(calc(2rem + 1vw), 8vw)"],
  ])("leaves a small screen room for its texts whatever is beside them: %s", (_what, padding, drawn) => {
    expect(toModernCssVars({ container: { padding } })["--modern-container-padding"]).toBe(drawn);
  });

  it("blurs what is behind the header only when a blur is asked for", () => {
    expect(toModernCssVars({ header: { blur: "0px" } })["--modern-header-blur"]).toBe("none");
    expect(toModernCssVars({ header: { blur: "0" } })["--modern-header-blur"]).toBe("none");
    expect(toModernCssVars({ header: { blur: "8px" } })["--modern-header-blur"]).toBe("blur(8px)");
  });

  it("rounds and lifts what the page already draws with the measures of the style", () => {
    const vars = toModernCssVars({ surface: { radius: "12px", shadow: "none" }, control: { radius: "2px" } });
    expect(vars["--card-radius"]).toBe("12px");
    expect(vars["--card-shadow"]).toBe("none");
    expect(vars["--control-radius"]).toBe("2px");
    expect(vars["--select-radius"]).toBe("2px");
    expect(vars["--button-radius"]).toBe("2px");
  });

  it("gives no variable to what is not a setting of the style", () => {
    const vars = toModernCssVars({ header: { color: "red" }, sidebar: { width: "1px" } } as never);
    expect(Object.keys(vars).filter((name) => name.startsWith("--modern-")).sort()).toEqual([...MODERN_STYLE_VARIABLES].sort());
  });

  it("reads settings that are not an object as none", () => {
    expect(toModernCssVars("modern" as never)).toEqual(toModernCssVars(undefined));
    expect(toModernCssVars({ header: "flat" } as never)).toEqual(toModernCssVars(undefined));
  });
});

describe("the layout of the Modern container style", () => {
  it("starts with the menu over the page, as the Classic style has it, and the entries of the guide at the left", () => {
    expect(modernLayout(undefined)).toEqual({ menuDocked: false, menuOpenOnLoad: true, guideAlignment: "left" });
  });

  it("takes what the site sets", () => {
    expect(modernLayout({ menu: { docked: true }, guide: { alignment: "center" } })).toEqual({ menuDocked: true, menuOpenOnLoad: true, guideAlignment: "center" });
    expect(modernLayout({ menu: { openOnLoad: false } })).toEqual({ menuDocked: false, menuOpenOnLoad: false, guideAlignment: "left" });
  });

  it("keeps what the site starts with for a value that is not one", () => {
    expect(modernLayout({ menu: { docked: "yes", openOnLoad: 0 }, guide: { alignment: "middle" } } as never)).toEqual({ menuDocked: false, menuOpenOnLoad: true, guideAlignment: "left" });
  });

  it("floats the menu over the page when not even what a site starts with says where it stands", () => {
    expect(modernLayout({}, {})).toEqual({ menuDocked: false, menuOpenOnLoad: true, guideAlignment: "left" });
  });
});

describe("what a site starts with", () => {
  it("sets every setting of the Modern style to a value that is drawn as written", () => {
    expect(defaults).toBeDefined();
    for (const [group, fields] of Object.entries(MODERN_STYLE_FIELDS)) {
      expect(Object.keys((defaults as Record<string, object>)[group] ?? {}).sort(), group).toEqual(Object.keys(fields).sort());
    }
    // Read alone, with nothing to fall back on, every default is kept as it is written.
    const vars = toModernCssVars(defaults, {});
    for (const name of MODERN_STYLE_VARIABLES) expect(vars[name], name).toBeTruthy();
  });
});
