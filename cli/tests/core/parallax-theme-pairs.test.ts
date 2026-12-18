import { expect, it } from "vitest";
// @ts-expect-error .mjs module without type declarations
import { LAYOUTS as layouts } from "../../data/layouts.mjs";
// @ts-expect-error .mjs module without type declarations
import { createThemeTemplate as createTemplate } from "../../builders/theme-template.mjs";

interface Layout {
  id: string;
  mode: "dark" | "light";
  supportsLightAndDarkModes: boolean;
  supportsLightAndDarkModesReference?: string;
}

interface Template {
  colors: Record<"background" | "primary" | "secondary" | "text" | "textSecondary" | "cardBackground" | "cardBorder" | "error" | "success", string>;
  backgroundEffects: {
    animation: { enabled: boolean };
    parallax: { enabled: boolean; pointer: number; scroll: number };
    accessibility: { reducedMotion: string; showPauseButton: boolean };
    layers: Array<{ kind: string; count: number; seed: number }>;
  };
}

const LAYOUTS = layouts as readonly Layout[];
const createThemeTemplate = createTemplate as (layout: Layout) => Template;
const EXPECTED_CATALOG_SIZE = 254;
const EXISTING_FAMILIES = [
  "aurora-borealis", "firefly-grove", "ocean-depths", "forest-canopy", "silver-rain",
  "cloud-harbor", "sakura-breeze", "autumn-embers", "glacier-fjord", "desert-mirage",
  "lavender-mist", "coral-lagoon", "bamboo-dawn", "thunder-horizon", "crystal-cavern",
  "lotus-pond", "golden-savanna", "alpine-meadow", "cosmic-tide", "paper-lanterns",
] as const;
const FAMILIES_2027 = [
  "opaline-fog", "chrome-ripple", "hologram-bloom", "iridescent-drift", "glass-canopy",
  "mycelium-threads", "kelp-drift", "pollen-field", "canyon-strata", "terracotta-current",
  "orbit-mist", "quantum-filament", "synaptic-pulse", "ultraviolet-silk", "satellite-echo",
  "contour-mesh", "folded-light", "moire-gradient", "kinetic-ink", "ceramic-wave",
  "saffron-hour", "copper-rain", "honeycomb-glow", "warm-clay", "velvet-spectrum",
] as const;
const HORIZON_FAMILIES = [
  "tidal-glass", "ember-orchard", "nordic-dusk", "jade-terrace", "peach-nebula",
  "graphite-bloom", "polar-neon", "amethyst-rain", "harbor-fog", "citrus-grove",
  "rosewood-drift", "cobalt-circuit", "mossy-stone", "sunlit-linen", "midnight-orchid",
  "arctic-aurora", "rust-mesa", "plasma-veil", "pine-smoke", "lilac-harbor",
  "brass-orbit", "sea-glass", "crimson-tide", "ink-lagoon", "honey-dusk",
  "frost-fern", "magenta-pulse", "dune-sapphire", "willow-stream", "opal-ember",
  "velour-night", "basalt-spark", "clover-field", "nebula-reef", "quartz-dawn",
  "storm-lantern", "mulberry-silk", "tundra-light", "papaya-breeze", "lapis-thread",
] as const;
/** WCAG 2.x: enhanced contrast for body text, the minimum one for the rest of the text. */
const BODY_TEXT_CONTRAST = 7;
const TEXT_CONTRAST = 4.5;

function luminance(hex: string): number {
  const channels = [1, 3, 5].map((start) => Number.parseInt(hex.slice(start, start + 2), 16) / 255);
  const [red, green, blue] = channels.map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrast(first: string, second: string): number {
  const [lighter, darker] = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (lighter + 0.05) / (darker + 0.05);
}

it("ships twenty additional parallax families with native dark and light variants", () => {
  expect(LAYOUTS).toHaveLength(EXPECTED_CATALOG_SIZE);
  for (const family of EXISTING_FAMILIES) {
    const pair = LAYOUTS.filter((layout) => layout.supportsLightAndDarkModesReference === family);
    expect(pair.map((layout) => layout.mode).sort(), family).toEqual(["dark", "light"]);
    for (const layout of pair) {
      expect(layout.supportsLightAndDarkModes, layout.id).toBe(true);
      const background = createThemeTemplate(layout).backgroundEffects;
      expect(background.parallax.enabled, layout.id).toBe(true);
      expect(background.parallax.pointer, layout.id).toBeGreaterThan(0);
      expect(background.parallax.scroll, layout.id).toBeGreaterThan(0);
    }
  }
});

it("publishes 25 parallax families for the 2027 collection with paired composition", () => {
  expect(LAYOUTS).toHaveLength(EXPECTED_CATALOG_SIZE);
  for (const family of FAMILIES_2027) {
    const pair = LAYOUTS.filter((layout) => layout.supportsLightAndDarkModesReference === family);
    expect(pair.map((layout) => layout.id).sort(), family).toEqual([`${family}-dark`, `${family}-light`]);
    expect(pair.map((layout) => layout.mode).sort(), family).toEqual(["dark", "light"]);
    const backgrounds = pair.map((layout) => {
      expect(layout.supportsLightAndDarkModes, layout.id).toBe(true);
      const background = createThemeTemplate(layout).backgroundEffects;
      expect(background.animation.enabled, layout.id).toBe(true);
      expect(background.parallax.enabled, layout.id).toBe(true);
      expect(background.parallax.pointer, layout.id).toBeGreaterThan(0);
      expect(background.parallax.scroll, layout.id).toBeGreaterThan(0);
      expect(background.accessibility, layout.id).toEqual({ reducedMotion: "static", showPauseButton: true });
      expect(background.layers.length, layout.id).toBeGreaterThan(0);
      return background;
    });
    expect(backgrounds[0].layers.map(({ kind, count, seed }) => ({ kind, count, seed })), family)
      .toEqual(backgrounds[1].layers.map(({ kind, count, seed }) => ({ kind, count, seed })));
  }
});

it("publishes 40 parallax families for the Horizon collection, each with a dark and a light variant of one composition", () => {
  expect(new Set(HORIZON_FAMILIES).size).toBe(40);
  for (const family of HORIZON_FAMILIES) {
    const pair = LAYOUTS.filter((layout) => layout.supportsLightAndDarkModesReference === family);
    expect(pair.map((layout) => layout.id).sort(), family).toEqual([`${family}-dark`, `${family}-light`]);
    expect(pair.map((layout) => layout.mode).sort(), family).toEqual(["dark", "light"]);
    const backgrounds = pair.map((layout) => {
      expect(layout.supportsLightAndDarkModes, layout.id).toBe(true);
      const background = createThemeTemplate(layout).backgroundEffects;
      expect(background.animation.enabled, layout.id).toBe(true);
      expect(background.parallax.enabled, layout.id).toBe(true);
      expect(background.parallax.pointer, layout.id).toBeGreaterThan(0);
      expect(background.parallax.scroll, layout.id).toBeGreaterThan(0);
      expect(background.accessibility, layout.id).toEqual({ reducedMotion: "static", showPauseButton: true });
      expect(background.layers, layout.id).toHaveLength(3);
      return background;
    });
    expect(backgrounds[0].layers.map(({ kind, count, seed }) => ({ kind, count, seed })), family)
      .toEqual(backgrounds[1].layers.map(({ kind, count, seed }) => ({ kind, count, seed })));
  }
});

it("keeps the text of every Horizon theme readable over its page and its cards", () => {
  for (const family of HORIZON_FAMILIES) {
    for (const layout of LAYOUTS.filter((entry) => entry.supportsLightAndDarkModesReference === family)) {
      const { colors } = createThemeTemplate(layout);
      for (const surface of [colors.background, colors.cardBackground]) {
        expect(contrast(colors.text, surface), `${layout.id} text`).toBeGreaterThanOrEqual(BODY_TEXT_CONTRAST);
        for (const token of ["textSecondary", "primary", "secondary", "error", "success"] as const) {
          expect(contrast(colors[token], surface), `${layout.id} ${token}`).toBeGreaterThanOrEqual(TEXT_CONTRAST);
        }
      }
    }
  }
});

it("gives every Horizon family a palette of its own", () => {
  const palettes = HORIZON_FAMILIES.flatMap((family) => LAYOUTS
    .filter((layout) => layout.supportsLightAndDarkModesReference === family)
    .map((layout) => { const { background, primary, secondary } = createThemeTemplate(layout).colors; return `${background} ${primary} ${secondary}`; }));
  expect(new Set(palettes).size).toBe(80);
});
