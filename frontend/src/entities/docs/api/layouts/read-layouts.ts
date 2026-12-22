import { buildFallbackLayoutsAndThemes } from "@/entities/docs/lib/fallback-layouts";
import { WEB_ADDRESS } from "@/entities/docs/lib/config/read-config-file";
import { isRecord } from "@/entities/docs/lib/config/config-value-reader";
import type { LayoutItem, LayoutsConfig, LayoutsIssue, ThemeTemplate } from "@/entities/docs/model/types";
import { readConfigFile } from "@gitpagedocs/tools/config-format";
import { templateFromIndex } from "@gitpagedocs/tools/layouts";
import { joinConfigParts } from "../config/join-config-parts";
import type { LayoutsPlan, LayoutsSource } from "./plan-layouts";

/** How the files are read; null when one is not there or cannot be reached. */
export interface LayoutsReader {
  readAddress: (url: string) => Promise<string | null>;
  /** Reads a path of the project. */
  readPath: (path: string) => Promise<string | null>;
}

export interface LoadedLayouts {
  layoutsConfig: LayoutsConfig;
  themes: Record<string, ThemeTemplate>;
  /** Why the layouts of the project were replaced by the official ones. */
  layoutsIssues?: readonly LayoutsIssue[];
}

interface FoundFile {
  location: string;
  text: string;
}

const hasText = (value: unknown): boolean => typeof value === "string" && value.trim().length > 0;
const isOptionalText = (value: unknown): boolean => value === undefined || typeof value === "string";

function isLayoutsConfig(value: unknown): value is LayoutsConfig {
  return isRecord(value) && Array.isArray(value.layouts) && value.layouts.length > 0
    && value.layouts.every((layout) => isRecord(layout) && hasText(layout.id) && hasText(layout.file)
      && [layout.name, layout.author, layout.mode].every(isOptionalText));
}

/** The page is drawn with the colors and the components of a template; the rest has defaults. */
export function isThemeTemplate(value: unknown): value is ThemeTemplate {
  return isRecord(value) && isRecord(value.colors) && Object.values(value.colors).every(isOptionalText)
    && isRecord(value.components) && Object.values(value.components).every(isRecord);
}

/** What an index keeps only to draw its templates: a page that has the templates reads none of it. */
const DRAWING_KEYS: ReadonlySet<string> = new Set(["base", "colors", "extends", "overrides"]);

function withoutDrawingKeys<Value extends object>(value: Value): Value {
  return Object.fromEntries(Object.entries(value).filter(([key]) => !DRAWING_KEYS.has(key))) as Value;
}

/** The layouts of an index, without what their templates are drawn from. */
function toCatalogue(index: LayoutsConfig): LayoutsConfig {
  return { ...withoutDrawingKeys(index), layouts: index.layouts.map(withoutDrawingKeys) };
}

/** The template an index draws for one of its layouts, when it carries what the template is made of. */
function drawTemplate(index: LayoutsConfig & { base?: unknown }, layout: LayoutItem): ThemeTemplate | undefined {
  // A layout may start from another one of the index, so all of them are given.
  const template = templateFromIndex(index.base, layout, index.layouts);
  return isThemeTemplate(template) ? template : undefined;
}

async function readFirst(locations: readonly string[], reader: LayoutsReader): Promise<FoundFile | null> {
  for (const location of locations) {
    const text = await (WEB_ADDRESS.test(location) ? reader.readAddress(location) : reader.readPath(location));
    if (text !== null) return { location, text };
  }
  return null;
}

async function readTemplate(locations: readonly string[], reader: LayoutsReader): Promise<{ template: ThemeTemplate } | { issue: LayoutsIssue }> {
  const found = await readFirst(locations, reader);
  if (!found) return { issue: { kind: "missing", file: locations[0] } };
  const template = readConfigFile(found.text, found.location);
  return isThemeTemplate(template) ? { template } : { issue: { kind: "invalid", file: found.location } };
}

/** Everything a source has, with what is wrong in it; null when it has no index. */
async function readSource(source: LayoutsSource, reader: LayoutsReader): Promise<(LoadedLayouts & { layoutsIssues: LayoutsIssue[] }) | null> {
  const index = await readFirst(source.indexes, reader);
  if (!index) return null;
  const readText = (location: string) => (WEB_ADDRESS.test(location) ? reader.readAddress(location) : reader.readPath(location));
  // An index can keep its layouts in other files; one that cannot be used leaves the index invalid.
  const { config: layoutsConfig, configError } = await joinConfigParts(readConfigFile(index.text, index.location), index.location, readText);
  if (configError || !isLayoutsConfig(layoutsConfig)) {
    return { layoutsConfig: { layouts: [] }, themes: {}, layoutsIssues: [{ kind: "invalid", file: index.location }] };
  }
  const templates = await Promise.all(layoutsConfig.layouts.map(async (layout) => {
    // A file is read only for a layout the index cannot draw.
    const template = source.drawsTemplates ? drawTemplate(layoutsConfig, layout) : undefined;
    return template ? { template } : readTemplate(source.templates(layout.file), reader);
  }));
  const themes: Record<string, ThemeTemplate> = {};
  const layoutsIssues: LayoutsIssue[] = [];
  templates.forEach((result, position) => {
    if ("issue" in result) layoutsIssues.push(result.issue);
    else themes[layoutsConfig.layouts[position].id] = result.template;
  });
  return { layoutsConfig: source.drawsTemplates ? toCatalogue(layoutsConfig) : layoutsConfig, themes, layoutsIssues };
}

/** The official layouts; a template that cannot be read is left out, since there is nothing better to show. */
async function readOfficialLayouts(sources: readonly LayoutsSource[], reader: LayoutsReader): Promise<LoadedLayouts> {
  for (const source of sources) {
    const official = await readSource(source, reader);
    if (official && Object.keys(official.themes).length > 0) {
      return { layoutsConfig: official.layoutsConfig, themes: official.themes };
    }
  }
  return buildFallbackLayoutsAndThemes();
}

/** The layouts of the project when every file of them can be used, or else what `otherwise` gives and the reason. */
async function ownLayoutsOr(
  { project, absence }: Pick<LayoutsPlan, "project" | "absence">,
  reader: LayoutsReader,
  otherwise: () => Promise<LoadedLayouts>,
): Promise<LoadedLayouts> {
  for (const source of project) {
    const own = await readSource(source, reader);
    if (!own) continue;
    const { layoutsIssues, ...layouts } = own;
    return layoutsIssues.length === 0 ? layouts : { ...await otherwise(), layoutsIssues };
  }
  const layouts = await otherwise();
  return absence ? { ...layouts, layoutsIssues: [absence] } : layouts;
}

/** The layouts of the project when every file of them can be used, or else the official ones and the reason. */
export function readLayouts(plan: LayoutsPlan, reader: LayoutsReader): Promise<LoadedLayouts> {
  return ownLayoutsOr(plan, reader, () => readOfficialLayouts(plan.official, reader));
}

/**
 * The layouts of a documentation a page keeps in its memory: its own when
 * every file of them can be used, or else the ones the page already has, and
 * the reason. Nothing is fetched, so a file kept at an address counts as one
 * the documentation does not have.
 */
export function readMemoryLayouts(plan: Pick<LayoutsPlan, "project" | "absence">, readPath: LayoutsReader["readPath"], given: LoadedLayouts): Promise<LoadedLayouts> {
  return ownLayoutsOr(plan, { readAddress: async () => null, readPath }, async () => given);
}
