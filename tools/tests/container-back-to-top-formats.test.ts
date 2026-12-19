import { describe, expect, it } from "vitest";
import { applyRouteDefaults, readConfigFile } from "../src/config-format";

const SITE_OPTIONS = { enabled: true, minPageHeightViewports: 2.5, alignment: "center", display: "text", icon: "FiChevronsUp", iconSize: "24px" };
const SITE = { site: { containerBackToTop: SITE_OPTIONS } };
const ROUTE_OPTIONS = { enabled: true, alignment: "left" };
const VERSION = { routesPdf: [{ id: 55, backToTop: ROUTE_OPTIONS }, { id: 56 }] };

/** The options of the site written in each format a configuration file accepts. */
const SITE_FORMATS: Record<string, string> = {
  "config.json": JSON.stringify(SITE),
  "config.js": `export default ${JSON.stringify(SITE)};`,
  "config.mjs": `export default ${JSON.stringify(SITE)};`,
  "config.ts": `const config = ${JSON.stringify(SITE)};\nexport default config;`,
  "config.xml": "<config><site><containerBackToTop><enabled>true</enabled><minPageHeightViewports>2.5</minPageHeightViewports><alignment>center</alignment><display>text</display><icon>FiChevronsUp</icon><iconSize>24px</iconSize></containerBackToTop></site></config>",
  "config.txt": "site.containerBackToTop.enabled = true\nsite.containerBackToTop.minPageHeightViewports = 2.5\nsite.containerBackToTop.alignment = center\nsite.containerBackToTop.display = text\nsite.containerBackToTop.icon = FiChevronsUp\nsite.containerBackToTop.iconSize = 24px",
  "config.ini": "[site.containerBackToTop]\nenabled = true\nminPageHeightViewports = 2.5\nalignment = center\ndisplay = text\nicon = FiChevronsUp\niconSize = 24px",
};

/** The option of one route written in each format a version configuration accepts. */
const VERSION_FORMATS: Record<string, string> = {
  "config.json": JSON.stringify(VERSION),
  "config.js": `export default ${JSON.stringify(VERSION)};`,
  "config.mjs": `export default ${JSON.stringify(VERSION)};`,
  "config.ts": `const config = ${JSON.stringify(VERSION)};\nexport default config;`,
  "config.xml": '<config><routesPdf><item id="55"><backToTop enabled="true" alignment="left"/></item><item id="56"/></routesPdf></config>',
  "config.txt": 'routesPdf = [{ "id": 55, "backToTop": { "enabled": true, "alignment": "left" } }, { "id": 56 }]',
  "config.ini": '; the PDF routes\nroutesPdf = [{ "id": 55, "backToTop": { "enabled": true, "alignment": "left" } }, { "id": 56 }]',
};

describe("the back-to-top button of a container, in any configuration format", () => {
  it.each(Object.entries(SITE_FORMATS))("reads the options of the site from %s, each with its own type", (fileName, text) => {
    expect(readConfigFile(text, `gitpagedocs/${fileName}`)).toEqual(SITE);
  });

  it.each(Object.entries(VERSION_FORMATS))("reads the options of a route from %s", (fileName, text) => {
    expect(readConfigFile(text, `gitpagedocs/docs/versions/1.0.0/${fileName}`)).toEqual(VERSION);
  });

  it("reaches every route of a version through its route defaults, and a route keeps what it wrote", () => {
    const version = { routeDefaults: { backToTop: { enabled: true } }, routesMd: [{ id: 1 }, { id: 2, backToTop: { enabled: false } }] };
    expect(applyRouteDefaults(version)).toEqual({ routesMd: [{ id: 1, backToTop: { enabled: true } }, { id: 2, backToTop: { enabled: false } }] });
  });

  it("gives a route that writes its own options those alone, in place of the whole of the route defaults", () => {
    const version = { routeDefaults: { backToTop: { enabled: true, display: "text" } }, routesPdf: [{ id: 3, backToTop: { alignment: "left" } }] };
    expect(applyRouteDefaults(version)).toEqual({ routesPdf: [{ id: 3, backToTop: { alignment: "left" } }] });
  });
});
