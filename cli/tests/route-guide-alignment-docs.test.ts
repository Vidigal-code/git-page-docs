import { expect, it } from "vitest";

type Guides = Record<string, string>;

const guides: Record<string, Guides> = {
  en: (await import(new URL("../content/docs-en.mjs", import.meta.url).href) as { docsEn: Guides }).docsEn,
  pt: (await import(new URL("../content/docs-pt.mjs", import.meta.url).href) as { docsPt: Guides }).docsPt,
  es: (await import(new URL("../content/docs-es.mjs", import.meta.url).href) as { docsEs: Guides }).docsEs,
};

/** The route of the guide that stands at the right of its document with its entries at the left. */
const ALIGNED_ROUTE = JSON.stringify({ id: 43, routeGuideBrand: true, routeGuideBrandPosition: "right", routeGuideBrandAlignment: "left" }, null, 2);
/** The rows of the options table that tell where the guide stands and where its entries stand. */
const OPTION_ROWS = ["| `routeGuideBrandPosition` |", "| `routeGuideBrandAlignment` |"];

it.each(Object.keys(guides))("explains in the %s guide how the entries of a document guide are aligned, for a route, a version and the site", (language) => {
  const guide = guides[language].routeGuide;
  expect(guide).toContain(ALIGNED_ROUTE);
  for (const row of OPTION_ROWS) expect(guide, row).toContain(row);
  for (const name of ["`routeGuideBrandAlignmentDefault`", "`routeDefaults`", "`left`", "`center`", "`right`"]) expect(guide, name).toContain(name);
  expect(guide).toContain("[site]\nrouteGuideBrandAlignmentDefault = left");
});

it.each(Object.keys(guides))("lists the alignment of the site among the site settings of the %s configuration guide", (language) => {
  expect(guides[language].configuration).toMatch(/\| `routeGuideBrandAlignmentDefault` \|/);
});
