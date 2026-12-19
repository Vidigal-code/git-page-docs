import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { ContentTypeRouteConfig, HeaderMenuItem } from "../../frontend/src/entities/docs/model/types/config";
import { MARKDOWN_GFM_FIXTURE } from "./markdown-gfm";
import { MARKDOWN_GUIDE_FIXTURE } from "./markdown-guide";

export const MARKDOWN_ROUTE_ID = 9001;
export const MARKDOWN_GUIDE_ROUTE_ID = 9002;

/**
 * The same document in several routes: each sets where its guide stands and,
 * some of them, where its entries stand. Their ids are apart from the ones of
 * the other fixtures, which start at 9001.
 */
export const ALIGNMENT_GUIDE_ROUTES = {
  leftUnaligned: { id: 9101, routeGuideBrandPosition: "left" },
  centerUnaligned: { id: 9102, routeGuideBrandPosition: "center" },
  leftAlignedRight: { id: 9103, routeGuideBrandPosition: "left", routeGuideBrandAlignment: "right" },
  centerAlignedLeft: { id: 9104, routeGuideBrandPosition: "center", routeGuideBrandAlignment: "left" },
  rightAlignedCenter: { id: 9105, routeGuideBrandPosition: "right", routeGuideBrandAlignment: "center" },
} as const satisfies Record<string, ContentTypeRouteConfig>;

interface MarkdownFixtureConfig {
  routesMd: ContentTypeRouteConfig[];
  menusHeaderMd: HeaderMenuItem[];
}

interface FixtureSite {
  root: string;
  versionConfigPath: string;
  config: MarkdownFixtureConfig;
}

/** Adds a route that shows the guide fixture, in a file of its own, with the options of `route`. */
function addGuideRoute({ root, versionConfigPath, config }: FixtureSite, fileName: string, title: string, route: ContentTypeRouteConfig): void {
  const guidePath = path.posix.join(path.posix.dirname(versionConfigPath), `en/${fileName}`);
  const menu = { title, pathClick: guidePath };
  config.routesMd.push({
    path: { en: guidePath, pt: guidePath, es: guidePath },
    titleIsVisible: false,
    container: "full",
    routeGuideBrand: true,
    routeGuideBrandContainerTop: false,
    ...route,
  });
  config.menusHeaderMd.push({ id: route.id, en: menu, pt: menu, es: menu });
  writeFileSync(path.join(root, guidePath), MARKDOWN_GUIDE_FIXTURE);
}

export function prepareMarkdownFixture(root: string, versionConfigPath: string): void {
  const configPath = path.join(root, versionConfigPath);
  const config = JSON.parse(readFileSync(configPath, "utf8")) as MarkdownFixtureConfig;
  const markdownPath = path.posix.join(path.posix.dirname(versionConfigPath), "en/markdown-rendering-fixture.md");
  const localizedPath = { en: markdownPath, pt: markdownPath, es: markdownPath };
  const title = "Markdown rendering fixture";
  config.routesMd.push({
    id: MARKDOWN_ROUTE_ID,
    path: localizedPath,
    title: { en: title, pt: title, es: title },
    container: "full",
    fullscreenEnabled: true,
    routeGuideBrand: false,
  });
  const menu = { title, pathClick: markdownPath };
  config.menusHeaderMd.push({ id: MARKDOWN_ROUTE_ID, en: menu, pt: menu, es: menu });
  writeFileSync(path.join(root, markdownPath), MARKDOWN_GFM_FIXTURE);
  const site: FixtureSite = { root, versionConfigPath, config };
  addGuideRoute(site, "markdown-guide-fixture.md", "Configurable document guide", {
    id: MARKDOWN_GUIDE_ROUTE_ID,
    routeGuideTags: ["h1", "h2", "h3", "p", "table", "pre", "img", "summary"],
    routeGuideBrandPosition: "left",
  });
  for (const [name, route] of Object.entries(ALIGNMENT_GUIDE_ROUTES)) {
    addGuideRoute(site, `markdown-guide-${name}.md`, `Document guide: ${name}`, { routeGuideTags: ["h1", "h2", "h3"], ...route });
  }
  writeFileSync(configPath, JSON.stringify(config, null, 2));
}
