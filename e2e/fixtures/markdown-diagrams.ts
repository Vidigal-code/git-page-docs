import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { ContentTypeRouteConfig, HeaderMenuItem } from "../../frontend/src/entities/docs/model/types/config";

export const DIAGRAM_ROUTE_ID = 9003;
export const FLOWCHART_SOURCE = [
  "flowchart LR",
  "  accTitle: Documentation delivery",
  "  accDescr: Markdown passes validation before publication.",
  '  Source["Markdown"] --> Checks["Validation"]',
  '  Checks --> Published["Published docs"]',
].join("\n");

export const DIAGRAM_MARKDOWN = [
  "# Diagram rendering",
  "A diagram belongs to the document and keeps its source available.",
  "```mermaid\n" + FLOWCHART_SOURCE + "\n```",
  "The paragraph after the diagram remains readable.",
].join("\n\n");

interface DiagramFixtureConfig {
  "routes-md": ContentTypeRouteConfig[];
  "menus-header-md": HeaderMenuItem[];
}

export function prepareDiagramFixture(root: string, versionConfigPath: string): void {
  const configPath = path.join(root, versionConfigPath);
  const config = JSON.parse(readFileSync(configPath, "utf8")) as DiagramFixtureConfig;
  const documentPath = path.posix.join(path.posix.dirname(versionConfigPath), "en/markdown-diagrams-fixture.md");
  const title = "Markdown diagrams";
  const menu = { title, "path-click": documentPath };
  config["routes-md"].push({
    id: DIAGRAM_ROUTE_ID,
    path: { en: documentPath, pt: documentPath, es: documentPath },
    titleIsVisible: false,
    container: "full",
    fullscreenEnabled: true,
    RouteguideBrand: false,
  });
  config["menus-header-md"].push({ id: DIAGRAM_ROUTE_ID, en: menu, pt: menu, es: menu });
  writeFileSync(path.join(root, documentPath), DIAGRAM_MARKDOWN);
  writeFileSync(configPath, JSON.stringify(config, null, 2));
}
