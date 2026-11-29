import fs from "node:fs";
import path from "node:path";
import { expandLayout, readLayoutsConfig } from "./layouts-config.mjs";

const SOURCE_KEYS = new Set(["colors", "overrides", "version"]);

/** Compile the optional backgrounds into package-local data for standalone CLI installs. */
export function writeAnimatedLayoutData(layoutsRoot, outputFile) {
  const { base, layouts } = readLayoutsConfig(layoutsRoot);
  const animated = layouts.filter((layout) => layout.overrides?.backgroundEffects)
    .sort((first, second) => first.id.localeCompare(second.id));
  const entries = animated.map((layout) => {
    const item = Object.fromEntries(Object.entries(layout).filter(([key]) => !SOURCE_KEYS.has(key)));
    const template = expandLayout(base, layout);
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
