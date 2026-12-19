/**
 * Expands gitpagelayouts/config.json into the full templates consumed by viewers.
 * Shared defaults, palette rules and each layout definition live in one file,
 * where a layout that extends another writes only what differs. The expansion
 * itself is shared with the viewer, which draws the same templates from the
 * index it reads.
 */
import fs from "node:fs";
import path from "node:path";
import { expandLayout } from "./src/layouts/expand-layout.ts";

export { expandLayout, hexToRgba, resolveDerived, resolveRule } from "./src/layouts/expand-layout.ts";

export const LAYOUTS_CONFIG_FILENAME = "config.json";

export function readLayoutsConfig(layoutsRoot) {
  return JSON.parse(fs.readFileSync(path.join(layoutsRoot, LAYOUTS_CONFIG_FILENAME), "utf8"));
}

/** Writes every expanded template to `<layoutsRoot>/templates/<id>.json`; returns the ids written. */
export function writeExpandedTemplates(layoutsRoot) {
  const { base, layouts } = readLayoutsConfig(layoutsRoot);
  const templatesDir = path.join(layoutsRoot, "templates");
  fs.mkdirSync(templatesDir, { recursive: true });
  for (const layout of layouts) {
    const file = path.join(templatesDir, `${layout.id}.json`);
    fs.writeFileSync(file, `${JSON.stringify(expandLayout(base, layout, layouts), null, 2)}\n`);
  }
  return layouts.map((layout) => layout.id);
}
