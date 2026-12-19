import fs from "node:fs";
import path from "node:path";
import { expandLayout, readLayoutsConfig } from "./layouts-config.mjs";

/** What an index says only to draw a template: the catalogue the CLI lists has none of it. */
const SOURCE_KEYS = new Set(["colors", "extends", "overrides", "version"]);

/** Compile the optional backgrounds into package-local data for standalone CLI installs. */
export function writeAnimatedLayoutData(layoutsRoot, outputFile) {
  const { base, layouts } = readLayoutsConfig(layoutsRoot);
  // A layout may take its background from the one it extends, so the template says whether it has one.
  const entries = layouts
    .map((layout) => ({ layout, template: expandLayout(base, layout, layouts) }))
    .filter(({ template }) => template.backgroundEffects)
    .sort((first, second) => first.layout.id.localeCompare(second.layout.id))
    .map(({ layout, template }) => {
      const item = Object.fromEntries(Object.entries(layout).filter(([key]) => !SOURCE_KEYS.has(key)));
      return { layout: item, colors: template.colors, backgroundEffects: template.backgroundEffects };
    });
  const source = [
    "// Compiled from gitpagelayouts/config.json by pnpm run layouts:sync. Edit the configuration source.",
    `const themes = ${JSON.stringify(entries, null, 2)};`,
    "",
    "export const ANIMATED_LAYOUTS = themes.map(({ layout }) => layout);",
    "export const ANIMATED_THEME_COLORS = Object.fromEntries(themes.map(({ layout, colors }) => [layout.id, colors]));",
    "export const ANIMATED_BACKGROUNDS = Object.fromEntries(themes.map(({ layout, backgroundEffects }) => [layout.id, backgroundEffects]));",
    "",
  ].join("\n");
  fs.mkdirSync(path.dirname(outputFile), { recursive: true });
  fs.writeFileSync(outputFile, source, "utf8");
  return entries.map(({ layout }) => layout.id);
}
