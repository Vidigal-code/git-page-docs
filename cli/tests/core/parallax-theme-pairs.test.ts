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
  backgroundEffects: {
    animation: { enabled: boolean };
    parallax: { enabled: boolean; pointer: number; scroll: number };
    accessibility: { reducedMotion: string; showPauseButton: boolean };
    layers: Array<{ kind: string; count: number; seed: number }>;
  };
}

const LAYOUTS = layouts as readonly Layout[];
const createThemeTemplate = createTemplate as (layout: Layout) => Template;
const EXPECTED_CATALOG_SIZE = 174;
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
