import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MAX_LAYERS, THEME_BACKGROUND_KINDS, resolveThemeBackground, type ThemeTemplate } from "@/entities/docs";
import { withNewItem, withValueAt, type FieldPath } from "@/page-slices/create-docs/model/form";
import type { JsonObject, JsonValue } from "@/page-slices/create-docs/model/project";
import { THEME_SECTIONS, themeHints } from "@/page-slices/create-docs/model/theme-hints";
import { canAddMotion, withMotion } from "@/page-slices/create-docs/model/theme-motion";
import { paletteFollower } from "@/page-slices/create-docs/model/theme-palette";

const nord = (): JsonObject => JSON.parse(readFileSync("gitpagelayouts/templates/nord-dark.json", "utf8")) as JsonObject;
const at = (value: JsonValue, path: string): JsonValue => path.split(".").reduce<JsonValue>((current, step) => (current as Record<string, JsonValue>)[step], value);
const hints = themeHints();
const optionNames = (path: FieldPath, value: JsonValue = nord()): string[] => Object.keys(hints.options(path, value));
const choiceIds = (path: FieldPath, value: JsonValue = nord()): string[] | undefined => hints.choices(path, value)?.map(choice => choice.id);

describe("what a theme can say, offered where it is edited", () => {
  it("is every option the page draws, wherever it goes", () => {
    expect(optionNames(["colors"])).toEqual(expect.arrayContaining(["background", "primary", "secondary", "text", "textSecondary", "cardBackground", "cardBorder", "error", "success", "scrollbarTrack", "scrollbarThumb", "scrollbarThumbHover"]));
    expect(optionNames(["typography", "fontSize"])).toEqual(["small", "base", "medium", "large", "xlarge"]);
    expect(optionNames(["components"])).toEqual(["header", "footer", "card", "button", "select", "checkbox", "headerControls"]);
    expect(optionNames(["components", "headerControls", "common"])).toEqual(["borderRadius", "border", "backgroundColor"]);
    expect(optionNames(["animations"])).toEqual(["enableTypingEffect", "enableGlow", "transitionDuration", "containers"]);
    expect(optionNames(["animations", "containers"])).toEqual(["enabled", "effect", "duration", "delay", "distance", "ease", "frames"]);
    expect(optionNames(["backgroundEffects"])).toEqual(["enabled", "surface", "opacity", "animation", "parallax", "performance", "accessibility", "layers"]);
    expect(optionNames(["backgroundEffects", "layers", 3])).toEqual(expect.arrayContaining(["count", "colors", "opacity", "size", "duration", "travel", "position", "blur", "glow", "rotation", "depth", "length", "characters", "rows", "seed", "frames"]));
    expect(optionNames(["backgroundEffects", "layers", 0, "frames", 7])).toEqual(["at", "x", "y", "rotate", "scale", "opacity"]);
    expect(optionNames([])).toEqual(["version", "typography", "animations", "backgroundEffects"]);
  });

  it("starts what it draws out of the palette in the colors of the theme", () => {
    const theme = nord();
    const { primary, cardBorder } = theme.colors as Record<string, string>;
    expect(hints.options(["components"], theme).select).toMatchObject({ focusBorderColor: expect.stringMatching(/^rgba\(/), border: `1px solid ${cardBorder}` });
    expect(hints.options(["colors"], theme).scrollbarThumbHover).toBe(primary);
  });

  it("is chosen where only some values are drawn, and written as well where any is", () => {
    expect(choiceIds(["mode"])).toEqual(["dark", "light"]);
    expect(choiceIds(["backgroundEffects", "layers", 0, "kind"])).toEqual([...THEME_BACKGROUND_KINDS]);
    expect(choiceIds(["animations", "containers", "effect"])).toEqual(["rise", "fade", "slide", "zoom"]);
    expect(choiceIds(["components", "select", "textAlign"])).toEqual(["left", "center", "right"]);
    expect(choiceIds(["backgroundEffects", "performance", "mode"])).toEqual(["auto", "full"]);
    expect(choiceIds(["backgroundEffects", "accessibility", "reducedMotion"])).toEqual(["static", "hide"]);
    expect(choiceIds(["name"])).toBeUndefined();
    expect(choiceIds(["typography", "fontFamily"])!.length).toBeGreaterThan(3);
    expect(hints.written(["typography", "fontFamily"])).toBe(true);
    expect(hints.written(["mode"])).toBe(false);
  });

  it("keeps what a theme is found by, and what its pair settles", () => {
    expect(hints.locked(["id"])).toBe(true);
    expect(hints.locked(["supportsLightAndDarkModes"])).toBe(true);
    expect(hints.locked(["name"])).toBe(false);
  });

  it("is moved within what can be drawn: a number by its limits, a measure by its unit", () => {
    const layer = (key: string): FieldPath => ["backgroundEffects", "layers", 0, key];
    expect(hints.range(layer("count"), 12)).toEqual({ min: 0, max: 80, step: 1 });
    expect(hints.range(layer("opacity"), 0.5)).toEqual({ min: 0, max: 1, step: 0.01 });
    expect(hints.range(["backgroundEffects", "layers", 0, "travel", "x"], 0)).toMatchObject({ min: -200, max: 200 });
    expect(hints.range(["backgroundEffects", "layers", 0, "frames", 1, "at"], 0)).toMatchObject({ min: 0, max: 1 });
    expect(hints.range(["animations", "containers", "duration"], 1)).toMatchObject({ min: 0.05, max: 5 });
    expect(hints.range(["animations", "containers", "frames", 0, "x"], 1)).toMatchObject({ min: -400, max: 400 });
    expect(hints.range(["components", "card", "padding"], "24px")).toMatchObject({ min: 0, step: 1 });
    expect(hints.range(["typography", "fontSize", "base"], "1rem")).toMatchObject({ step: 0.025 });
    expect(hints.range(["animations", "transitionDuration"], "0.22s")).toMatchObject({ step: 0.01 });
    // A pill is rounder than any measure asked for: the most is what the theme has.
    expect(hints.range(["components", "button", "borderRadius"], "999px")!.max).toBe(999);
    expect(hints.range(["components", "button", "padding"], "10px 18px")).toBeNull();
    expect(hints.range(["components", "card", "boxShadow"], "none")).toBeNull();
    expect(hints.range(["name"], "3px")).toBeNull();
    expect(hints.range(["version"], "1.0.0")).toBeNull();
  });

  it("has a section for each kind of thing a theme says, that together say all of it", () => {
    const keys = THEME_SECTIONS.flatMap(section => section.keys);
    expect(new Set(keys)).toEqual(new Set([...Object.keys(nord()), "backgroundEffects"]));
    expect(keys).toHaveLength(new Set(keys).size);
  });
});

describe("a movement added to a theme", () => {
  const drawn = (theme: JsonValue) => resolveThemeBackground({ theme: theme as unknown as ThemeTemplate });

  it.each([...THEME_BACKGROUND_KINDS])("is seen at once: %s", (kind) => {
    const { backgroundEffects: _none, ...still } = nord();
    const background = drawn(withMotion(still, kind))!;
    expect(background.layers).toHaveLength(1);
    expect(background.layers[0].kind).toBe(kind);
    expect(background.animation.enabled).toBe(true);
    expect(background.layers[0].opacity).toBeGreaterThan(0);
  });

  it("joins the ones there are, under a name of its own, and starts what was stopped", () => {
    const { backgroundEffects: _none, ...still } = nord();
    const stopped = withValueAt(withValueAt(withMotion(still, "stars"), ["backgroundEffects", "enabled"], false), ["backgroundEffects", "animation"], { enabled: false, speed: 2 });
    const both = withMotion(withMotion(stopped, "stars"), "waves");
    const background = drawn(both)!;
    expect(background.layers.map(layer => layer.kind)).toEqual(["stars", "stars", "waves"]);
    expect(new Set(background.layers.map(layer => layer.id)).size).toBe(3);
    expect(background.animation).toEqual({ enabled: true, speed: 2 });
  });

  it("is no more than a page draws", () => {
    let theme: JsonValue = nord();
    delete (theme as JsonObject).backgroundEffects;
    for (let added = 0; added < MAX_LAYERS; added++) {
      expect(canAddMotion(theme)).toBe(true);
      theme = withMotion(theme, "stars");
    }
    expect(canAddMotion(theme)).toBe(false);
    expect(withMotion(theme, "waves")).toEqual(theme);
  });

  it("is written frame by frame: a new layer and a new frame start as something that is drawn", () => {
    const theme = withMotion(nord(), "orbs");
    const layers: FieldPath = ["backgroundEffects", "layers"];
    const added = withNewItem(theme, layers, hints.template(layers, theme));
    const count = drawn(theme)!.layers.length;
    expect(drawn(added)!.layers).toHaveLength(count + 1);
    const framed = withValueAt(theme, [...layers, 0, "frames"], hints.options([...layers, 0], theme).frames);
    expect(drawn(framed)!.layers[0].frames.length).toBeGreaterThan(1);
    const frames: FieldPath = [...layers, 0, "frames"];
    // Frames that say no moment are spread evenly, so one more makes room for itself.
    expect(hints.template(frames, framed)).toEqual({ x: 0, y: 0, rotate: 0, scale: 1, opacity: 1 });
    expect(drawn(withNewItem(framed, frames, hints.template(frames, framed)))!.layers[0].frames.map(frame => frame.at)).toEqual([0, 1 / 3, 2 / 3, 1]);
  });
});

describe("a color of the palette that is changed", () => {
  const follow = (change: (theme: JsonObject) => void, opened = nord()): JsonObject => {
    const next = structuredClone(opened);
    change(next);
    return paletteFollower(opened)(next) as JsonObject;
  };
  const colors = (theme: JsonObject): Record<string, string> => theme.colors as Record<string, string>;

  it("goes with everything the theme draws out of it", () => {
    const theme = follow((next) => { colors(next).primary = "#102030"; });
    expect(at(theme, "components.button.hoverGlow")).toBe("0 0 0 3px rgba(16, 32, 48, 0.18)");
    expect(at(theme, "components.select.hoverBorderColor")).toBe("rgba(16, 32, 48, 0.7)");
    expect(at(theme, "components.checkbox.accentColor")).toBe("#102030");
    const bordered = follow((next) => { colors(next).cardBorder = "#abcdef"; });
    expect(at(bordered, "components.button.border")).toBe("1px solid #abcdef");
    expect(at(bordered, "components.select.border")).toBe("1px solid #abcdef");
  });

  it("leaves what the theme says of its own, and what only looks like it", () => {
    const opened = nord();
    ((opened.components as JsonObject).button as JsonObject).border = "2px dashed #ff00ff";
    (opened.colors as JsonObject).success = (opened.colors as JsonObject).primary;
    const theme = follow((next) => { colors(next).primary = "#102030"; colors(next).cardBorder = "#abcdef"; }, opened);
    expect(at(theme, "components.button.border")).toBe("2px dashed #ff00ff");
    expect(colors(theme).success).toBe(colors(opened).success);
  });

  it("is followed once it is a color again, however it was typed until then", () => {
    const opened = nord();
    const next = paletteFollower(opened);
    let theme: JsonValue = opened;
    for (const typed of ["#1", "#10203", "", "#a", "#a1b2c3"]) theme = next(withValueAt(theme, ["colors", "primary"], typed));
    expect(at(theme, "components.checkbox.accentColor")).toBe("#a1b2c3");
    expect(at(theme, "components.select.focusGlow")).toBe("0 0 0 4px rgba(161, 178, 195, 0.18)");
  });

  it("reaches the movement of the background, whichever color of the palette it has", () => {
    const opened = withMotion(nord(), "stars") as JsonObject;
    const { primary, secondary } = colors(opened);
    ((opened.backgroundEffects as JsonObject).layers as JsonObject[])[0].colors = [primary, secondary.toLowerCase(), "#123456"];
    const theme = follow((next) => {
      colors(next).primary = "#102030";
      colors(next).secondary = "#405060";
    }, opened);
    expect(at(theme, "backgroundEffects.layers.0.colors")).toEqual(["#102030", "#405060", "#123456"]);
  });

  it("takes nothing with it that only had its color while it passed by", () => {
    const opened = nord();
    ((opened.components as JsonObject).checkbox as JsonObject).checkMarkColor = "#000000";
    const next = paletteFollower(opened);
    let theme: JsonValue = opened;
    // The pointer goes through black, the color of every shadow, on its way to another one.
    for (const color of ["#305070", "#000000", "#a1b2c3"]) theme = next(withValueAt(theme, ["colors", "primary"], color));
    expect(at(theme, "components.card.boxShadow")).toBe(at(nord(), "components.card.boxShadow"));
    expect(at(theme, "components.checkbox.checkMarkColor")).toBe("#000000");
    expect(at(theme, "components.checkbox.accentColor")).toBe("#a1b2c3");
  });

  it("goes with the last key that had it, when two keys of the palette had the same", () => {
    const opened = nord();
    colors(opened).success = colors(opened).primary;
    const next = paletteFollower(opened);
    const first = next(withValueAt(opened, ["colors", "primary"], "#102030"));
    expect(at(first, "components.checkbox.accentColor")).toBe(colors(opened).success);
    const second = next(withValueAt(first, ["colors", "success"], "#405060"));
    expect(at(second, "components.checkbox.accentColor")).toBe("#405060");
  });

  it("is followed by what is written later in a color of the palette, and not by what is given another", () => {
    const opened = nord();
    const next = paletteFollower(opened);
    let theme = next(withValueAt(opened, ["components", "card", "boxShadow"], `0 0 4px ${colors(opened).secondary}`));
    theme = next(withValueAt(theme, ["components", "checkbox", "accentColor"], "#fafafa"));
    theme = next(withValueAt(theme, ["colors", "secondary"], "#405060"));
    theme = next(withValueAt(theme, ["colors", "primary"], "#102030"));
    expect(at(theme, "components.card.boxShadow")).toBe("0 0 4px #405060");
    expect(at(theme, "components.checkbox.accentColor")).toBe("#fafafa");
  });

  it("leaves what is no theme as it is", () => {
    const next = paletteFollower({ name: "x" });
    expect(next({ name: "y" })).toEqual({ name: "y" });
    expect(paletteFollower([1])([2])).toEqual([2]);
  });
});
