import { describe, expect, it } from "vitest";
import { applyRouteDefaults, readConfigFile } from "../src/config-format";

const SITE = { site: { routeGuideBrandAlignmentDefault: "left" } };
const VERSION = { routesMd: [{ id: 43, routeGuideBrand: true, routeGuideBrandPosition: "left", routeGuideBrandAlignment: "right" }, { id: 44 }] };

/** The alignment of the site written in each format a configuration file accepts. */
const SITE_FORMATS: Record<string, string> = {
  "config.json": JSON.stringify(SITE),
  "config.js": `export default ${JSON.stringify(SITE)};`,
  "config.mjs": `export default ${JSON.stringify(SITE)};`,
  "config.ts": `const config = ${JSON.stringify(SITE)};\nexport default config;`,
  "config.xml": "<config><site><routeGuideBrandAlignmentDefault>left</routeGuideBrandAlignmentDefault></site></config>",
  "config.txt": "site.routeGuideBrandAlignmentDefault = left",
  "config.ini": "[site]\nrouteGuideBrandAlignmentDefault = left",
};

/** The alignment of one route written in each format a version configuration accepts. */
const VERSION_FORMATS: Record<string, string> = {
  "config.json": JSON.stringify(VERSION),
  "config.js": `export default ${JSON.stringify(VERSION)};`,
  "config.mjs": `export default ${JSON.stringify(VERSION)};`,
  "config.ts": `const config = ${JSON.stringify(VERSION)};\nexport default config;`,
  "config.xml": '<config><routesMd><item id="43" routeGuideBrand="true" routeGuideBrandPosition="left" routeGuideBrandAlignment="right"/><item id="44"/></routesMd></config>',
  "config.txt": 'routesMd = [{ "id": 43, "routeGuideBrand": true, "routeGuideBrandPosition": "left", "routeGuideBrandAlignment": "right" }, { "id": 44 }]',
  "config.ini": '; the Markdown routes\nroutesMd = [{ "id": 43, "routeGuideBrand": true, "routeGuideBrandPosition": "left", "routeGuideBrandAlignment": "right" }, { "id": 44 }]',
};

describe("the alignment of the entries of a document guide, in any configuration format", () => {
  it.each(Object.entries(SITE_FORMATS))("reads the alignment of the site from %s", (fileName, text) => {
    expect(readConfigFile(text, `gitpagedocs/${fileName}`)).toEqual(SITE);
  });

  it.each(Object.entries(VERSION_FORMATS))("reads the alignment of a route from %s", (fileName, text) => {
    expect(readConfigFile(text, `gitpagedocs/docs/versions/1.0.0/${fileName}`)).toEqual(VERSION);
  });

  it("reaches every Markdown route of a version through its route defaults, and a route keeps its own", () => {
    const version = { routeDefaults: { routeGuideBrandAlignment: "right" }, routesMd: [{ id: 1 }, { id: 2, routeGuideBrandAlignment: "center" }] };
    expect(applyRouteDefaults(version)).toEqual({ routesMd: [{ id: 1, routeGuideBrandAlignment: "right" }, { id: 2, routeGuideBrandAlignment: "center" }] });
  });
});
