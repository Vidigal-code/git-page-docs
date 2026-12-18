/**
 * The layouts are written as small files under `gitpagelayouts/source/`: one
 * with the shared values and one per theme family, named by `source/config.json`
 * in `extends`. They are joined into `gitpagelayouts/config.json`, the index
 * every site reads, which stays one complete file so that a site already
 * published keeps reading it.
 */
import fs from "node:fs";
import path from "node:path";
import { resolveConfigExtends } from "./src/config-format/config-extends.ts";
import { LAYOUTS_CONFIG_FILENAME } from "./layouts-config.mjs";

/** Folder of the source files, inside a layouts folder. */
export const LAYOUTS_SOURCE_DIRNAME = "source";

/** A catalog has one file per family, read from disk: far more files than a browser should be asked to fetch. */
const SOURCE_LIMITS = { maxFiles: 2048 };

/** The index the source files join to. */
export async function joinLayoutsSource(layoutsRoot) {
  const sourceDir = path.join(layoutsRoot, LAYOUTS_SOURCE_DIRNAME);
  const readText = async (file) => fs.promises.readFile(path.join(sourceDir, file), "utf8").catch((error) => {
    if (error.code === "ENOENT") return null;
    throw error;
  });
  const text = await readText(LAYOUTS_CONFIG_FILENAME);
  if (text === null) throw new Error(`${path.join(sourceDir, LAYOUTS_CONFIG_FILENAME)} was not found`);
  const { config } = await resolveConfigExtends(JSON.parse(text), LAYOUTS_CONFIG_FILENAME, readText, SOURCE_LIMITS);
  return config;
}

/** Writes the joined index to `<layoutsRoot>/config.json`; returns how many layouts it lists. */
export async function writeLayoutsIndex(layoutsRoot) {
  const index = await joinLayoutsSource(layoutsRoot);
  fs.writeFileSync(path.join(layoutsRoot, LAYOUTS_CONFIG_FILENAME), `${JSON.stringify(index, null, 2)}\n`);
  return index.layouts.length;
}
