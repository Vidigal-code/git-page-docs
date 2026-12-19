import { describe, expect, it } from "vitest";
import { expandLayout, templateFromIndex } from "../src/layouts";

const BASE = {
  shared: {
    author: "Team", version: "1.0.0",
    typography: { fontFamily: "Inter", fontSize: { base: "1rem" } },
    animations: { enableGlow: true },
  },
  modes: {
    dark: { components: { card: { boxShadow: "none", padding: "24px" } } },
    light: { components: { card: { boxShadow: "soft", padding: "24px" } } },
  },
  derived: {
    components: {
      header: { backgroundColor: "{cardBackground}", borderBottom: "1px solid {cardBorder}" },
      button: { hoverGlow: "0 0 0 3px {primary|0.2}" },
    },
  },
};

const LAYOUT = {
  id: "ink-dark", name: "Ink Dark", file: "templates/ink-dark.json", mode: "dark", supportsLightAndDarkModes: false,
  colors: { background: "#000000", primary: "#336699", cardBackground: "#111111", cardBorder: "#222" },
  overrides: { components: { card: { padding: "8px" } } },
};

describe("expandLayout", () => {
  it("draws a template from what all share, what its mode adds, its palette and what it changes, in that order", () => {
    expect(expandLayout(BASE, LAYOUT)).toEqual({
      id: "ink-dark", name: "Ink Dark", author: "Team", version: "1.0.0", mode: "dark", supportsLightAndDarkModes: false,
      colors: LAYOUT.colors,
      typography: BASE.shared.typography,
      components: {
        header: { backgroundColor: "#111111", borderBottom: "1px solid #222" },
        card: { padding: "8px", boxShadow: "none" },
        button: { hoverGlow: "0 0 0 3px rgba(51, 102, 153, 0.2)" },
      },
      animations: { enableGlow: true },
    });
  });

  it("writes the keys of a template in the order of its schema", () => {
    const template = expandLayout(BASE, LAYOUT);
    expect(Object.keys(template)).toEqual(["id", "name", "author", "version", "mode", "supportsLightAndDarkModes", "colors", "typography", "components", "animations"]);
    expect(Object.keys(template.components as object)).toEqual(["header", "card", "button"]);
  });

  it("refuses a mode the catalogue does not have and a rule that names a color the layout does not have", () => {
    expect(() => expandLayout(BASE, { ...LAYOUT, mode: "sepia" })).toThrow(/unknown mode "sepia"/);
    expect(() => expandLayout(BASE, { ...LAYOUT, colors: { background: "#000000" } })).toThrow(/Unknown palette token/);
  });
});

describe("templateFromIndex", () => {
  it("is the template of a layout whose index carries what it is made of", () => {
    expect(templateFromIndex(BASE, LAYOUT)).toEqual(expandLayout(BASE, LAYOUT));
  });

  it.each([
    ["no base", undefined, LAYOUT],
    ["a base that is not a group of values", "base", LAYOUT],
    ["a base without what all share", { modes: BASE.modes }, LAYOUT],
    ["a base without modes", { shared: BASE.shared }, LAYOUT],
    ["a layout without colors", BASE, { ...LAYOUT, colors: undefined }],
    ["a color that is not text", BASE, { ...LAYOUT, colors: { ...LAYOUT.colors, primary: 7 } }],
    ["a layout without a mode", BASE, { ...LAYOUT, mode: undefined }],
    ["a mode the catalogue does not have", BASE, { ...LAYOUT, mode: "sepia" }],
    ["a mode named after what every object has", BASE, { ...LAYOUT, mode: "constructor" }],
    ["a rule that names a color the layout does not have", BASE, { ...LAYOUT, colors: { background: "#000000" } }],
    ["a rule that is neither text nor a group", { ...BASE, derived: { components: 3 } }, LAYOUT],
    ["something that is not a layout", BASE, "ink-dark"],
  ])("is nothing with %s, so the file of the layout is read", (_case, base, layout) => {
    expect(templateFromIndex(base, layout)).toBeUndefined();
  });

  it("never lets a catalogue reach what every object inherits", () => {
    const overrides = JSON.parse('{"__proto__": {"reached": true}, "components": {"__proto__": {"reached": true}}}');
    const template = templateFromIndex(BASE, { ...LAYOUT, overrides });
    expect(template).toBeDefined();
    expect(({} as Record<string, unknown>).reached).toBeUndefined();
    expect((template as Record<string, unknown>).reached).toBeUndefined();
  });
});

/** A base with nothing to share, so that a template shows only what its layout changes. */
const PLAIN_BASE = { shared: { author: "Team", version: "1.0.0" }, modes: { dark: {}, light: {} } };

const DARK = {
  id: "tide-dark", name: "Tide Dark", mode: "dark", supportsLightAndDarkModes: true,
  colors: { background: "#001018", primary: "#22D3EE", secondary: "#A5B4FC", cardBackground: "#06202B" },
  overrides: {
    backgroundEffects: {
      enabled: true,
      surface: "radial-gradient({cardBackground} 0%, {background} 78%)",
      animation: { enabled: true, speed: 0.6 },
      layers: [
        { id: "tide-orbs-1", kind: "orbs", count: 4, colors: ["{primary}", "{secondary}"], opacity: 0.24, shadow: "0 0 8px {primary|0.5}" },
        { id: "tide-stars-2", kind: "stars", count: 20, colors: ["{secondary}"], opacity: 0.5 },
      ],
    },
  },
};

const LIGHT = {
  id: "tide-light", name: "Tide Light", mode: "light", supportsLightAndDarkModes: true,
  colors: { background: "#F0FBFF", primary: "#0E7490", secondary: "#4338CA", cardBackground: "#FFFFFF" },
  extends: "tide-dark",
  overrides: { backgroundEffects: { layers: [{ id: "tide-orbs-1", opacity: 0.17 }] } },
};

describe("a layout whose changes name the colors of its palette", () => {
  it("is drawn with those colors, in a text, in a list and with a transparency", () => {
    expect(expandLayout(PLAIN_BASE, DARK).backgroundEffects).toEqual({
      enabled: true,
      surface: "radial-gradient(#06202B 0%, #001018 78%)",
      animation: { enabled: true, speed: 0.6 },
      layers: [
        { id: "tide-orbs-1", kind: "orbs", count: 4, colors: ["#22D3EE", "#A5B4FC"], opacity: 0.24, shadow: "0 0 8px rgba(34, 211, 238, 0.5)" },
        { id: "tide-stars-2", kind: "stars", count: 20, colors: ["#A5B4FC"], opacity: 0.5 },
      ],
    });
  });
});

describe("a layout that extends another", () => {
  it("starts from what that one changes, drawn with its own palette, and writes only what differs", () => {
    expect(expandLayout(PLAIN_BASE, LIGHT, [DARK, LIGHT]).backgroundEffects).toEqual({
      enabled: true,
      surface: "radial-gradient(#FFFFFF 0%, #F0FBFF 78%)",
      animation: { enabled: true, speed: 0.6 },
      layers: [
        { id: "tide-orbs-1", kind: "orbs", count: 4, colors: ["#0E7490", "#4338CA"], opacity: 0.17, shadow: "0 0 8px rgba(14, 116, 144, 0.5)" },
        { id: "tide-stars-2", kind: "stars", count: 20, colors: ["#4338CA"], opacity: 0.5 },
      ],
    });
  });

  it("keeps its own name, mode and palette, and leaves no trace of extends in its template", () => {
    const template = expandLayout(PLAIN_BASE, LIGHT, [DARK, LIGHT]);

    expect(template).toMatchObject({ id: "tide-light", name: "Tide Light", mode: "light", colors: LIGHT.colors });
    expect(template).not.toHaveProperty("extends");
    expect(template).not.toHaveProperty("overrides");
  });

  it("leaves the layout it extends as it was", () => {
    const layouts = [structuredClone(DARK), structuredClone(LIGHT)];

    expandLayout(PLAIN_BASE, layouts[1], layouts);

    expect(layouts).toEqual([DARK, LIGHT]);
    expect(expandLayout(PLAIN_BASE, layouts[0], layouts)).toEqual(expandLayout(PLAIN_BASE, DARK));
  });

  it("adds an item whose id is new, replaces a list of plain values and joins groups key by key", () => {
    const dusk = {
      ...LIGHT, id: "tide-dusk", extends: "tide-dark",
      overrides: {
        backgroundEffects: {
          animation: { speed: 0.3 },
          layers: [{ id: "tide-stars-2", colors: ["{primary}"] }, { id: "tide-waves-3", kind: "waves", count: 2, colors: ["{secondary}"], opacity: 0.1 }],
        },
      },
    };

    expect(expandLayout(PLAIN_BASE, dusk, [DARK, dusk]).backgroundEffects).toMatchObject({
      enabled: true,
      animation: { enabled: true, speed: 0.3 },
      layers: [
        { id: "tide-orbs-1", opacity: 0.24, colors: ["#0E7490", "#4338CA"] },
        { id: "tide-stars-2", kind: "stars", count: 20, colors: ["#0E7490"], opacity: 0.5 },
        { id: "tide-waves-3", kind: "waves", count: 2, colors: ["#4338CA"], opacity: 0.1 },
      ],
    });
  });

  it("follows a layout that extends another in turn, the nearest one last", () => {
    const dusk = { ...LIGHT, id: "tide-dusk", extends: "tide-light", overrides: { backgroundEffects: { animation: { speed: 0.3 } } } };

    const effects = expandLayout(PLAIN_BASE, dusk, [DARK, LIGHT, dusk]).backgroundEffects as { animation: unknown; layers: Array<{ opacity: number }> };

    expect(effects.animation).toEqual({ enabled: true, speed: 0.3 });
    expect(effects.layers.map((layer) => layer.opacity)).toEqual([0.17, 0.5]);
  });

  it("needs no changes of its own", () => {
    const twin = { ...LIGHT, id: "tide-twin", overrides: undefined };

    expect(expandLayout(PLAIN_BASE, twin, [DARK, twin]).backgroundEffects).toEqual(expandLayout(PLAIN_BASE, { ...DARK, colors: LIGHT.colors }).backgroundEffects);
  });

  it.each([
    ["a layout the catalogue does not have", { ...LIGHT, extends: "tide-night" }, [DARK], 'Layout "tide-light" extends "tide-night", which the catalogue does not have'],
    ["a catalogue that was not given", LIGHT, undefined, 'Layout "tide-light" extends "tide-dark", which the catalogue does not have'],
    ["itself", { ...LIGHT, extends: "tide-light" }, [DARK], 'Layout "tide-light" extends itself (tide-light → tide-light)'],
    ["a layout that leads back to it", LIGHT, [{ ...DARK, extends: "tide-light" }], 'Layout "tide-light" extends itself (tide-light → tide-dark → tide-light)'],
    ["something that is not the id of a layout", { ...LIGHT, extends: ["tide-dark"] }, [DARK], 'Layout "tide-light" must name in "extends" the id of one layout'],
    ["a color its palette does not have", { ...LIGHT, colors: { background: "#FFFFFF" } }, [DARK], "Unknown palette token"],
  ])("is refused when it names %s", (_case, layout, others, message) => {
    const layouts = others && [...others, layout];

    expect(() => expandLayout(PLAIN_BASE, layout as never, layouts as never)).toThrow(message);
    expect(templateFromIndex(PLAIN_BASE, layout, layouts)).toBeUndefined();
  });

  it("is drawn from an index that carries the layout it extends", () => {
    expect(templateFromIndex(PLAIN_BASE, LIGHT, [DARK, LIGHT])).toEqual(expandLayout(PLAIN_BASE, LIGHT, [DARK, LIGHT]));
    expect(templateFromIndex(PLAIN_BASE, LIGHT, "not a list")).toBeUndefined();
  });

  it("never lets a catalogue reach what every object inherits through the layout it extends", () => {
    const dark = { ...DARK, overrides: JSON.parse('{"__proto__": {"reached": true}, "backgroundEffects": {"layers": [{"id": "a", "__proto__": {"reached": true}}]}}') };
    const light = { ...LIGHT, overrides: JSON.parse('{"backgroundEffects": {"layers": [{"id": "a", "__proto__": {"reached": true}}]}}') };

    const template = templateFromIndex(PLAIN_BASE, light, [dark, light]) as { backgroundEffects: { layers: Array<Record<string, unknown>> } };

    expect(template.backgroundEffects.layers).toEqual([{ id: "a" }]);
    expect(({} as Record<string, unknown>).reached).toBeUndefined();
    expect(template.backgroundEffects.layers[0].reached).toBeUndefined();
  });
});
