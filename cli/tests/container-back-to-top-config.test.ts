import { expect, it } from "vitest";
import { ROUTE_LIST_KEYS } from "@gitpagedocs/tools/config-format";
import { buildRootConfig } from "../builders/root-config-builder.mjs";

interface BackToTopOptions { enabled?: boolean }
interface ExampleRoute { id: number; backToTop?: BackToTopOptions; pagination?: { items: unknown[] } }
interface VersionConfig {
  routesPdf: ExampleRoute[];
  pages: { id: number; blocks: { type: string; routeId: number }[] }[];
}
type Guides = Record<string, string>;

const PAGINATED_EXAMPLE_PAGE = 50;
const SHIPPED = { enabled: false, minPageHeightViewports: 3, alignment: "right", display: "icon", icon: "FiArrowUp", iconSize: "20px" };
/** The row of the options table that explains each option. */
const OPTION_ROWS = ["| `enabled` |", "| `minPageHeightViewports` |", "| `alignment` |", "| `display` |", "| `icon` / `iconSize` |"];

const builderPath = new URL("../builders/version-config-builder.mjs", import.meta.url).href;
const { buildVersionConfig } = await import(builderPath) as { buildVersionConfig(version: string): VersionConfig };
const guides: Record<string, Guides> = {
  en: (await import(new URL("../content/docs-en.mjs", import.meta.url).href) as { docsEn: Guides }).docsEn,
  pt: (await import(new URL("../content/docs-pt.mjs", import.meta.url).href) as { docsPt: Guides }).docsPt,
  es: (await import(new URL("../content/docs-es.mjs", import.meta.url).href) as { docsEs: Guides }).docsEs,
};

it("ships the back-to-top button of a container turned off, with every option a site can change", () => {
  expect(buildRootConfig().site.containerBackToTop).toEqual(SHIPPED);
});

it("turns the button on in the PDF container of the paginated example, beside its pagination", () => {
  const config = buildVersionConfig("0.0.13");
  const example = config.pages.find((page) => page.id === PAGINATED_EXAMPLE_PAGE);
  const pdfBlock = example?.blocks.find((block) => block.type === "pdf");
  const route = config.routesPdf.find((candidate) => candidate.id === pdfBlock?.routeId);
  expect(route?.backToTop).toEqual({ enabled: true });
  expect(route?.pagination?.items.length).toBeGreaterThanOrEqual(2);
});

it.each(Object.keys(guides))("explains the site options and the option of a route in the %s configuration guide", (language) => {
  const guide = guides[language].configuration;
  expect(guide).toContain(JSON.stringify({ site: { containerBackToTop: SHIPPED } }, null, 2));
  expect(guide).toContain('"backToTop": {');
  for (const row of OPTION_ROWS) expect(guide, row).toContain(row);
  expect(guide).toContain("[site.containerBackToTop]");
  expect(guide).toMatch(/\| `containerBackToTop` \|/);
  // Every route collection takes the option, and the guide names each of them.
  for (const collection of ROUTE_LIST_KEYS) expect(guide, collection).toContain(`\`${collection}\``);
});

it.each(Object.keys(guides))("points to the button from the %s pagination guide", (language) => {
  expect(guides[language].containerPagination).toContain("site.containerBackToTop");
});
