import { describe, expect, it } from "vitest";
import { loadLinksDocument } from "@/entities/docs/lib/links/load-links-document";
import { DEFAULT_LINK_TARGET, parseLinksConfig } from "@/entities/docs/lib/links/parse-links-config";
import { DEFAULT_CARD_BUTTON, MAX_CARD_ITEMS } from "@/entities/docs/lib/config/card-list-reader";

const reads = (files: Record<string, string>) => async (path: string) => files[path] ?? null;

describe("parseLinksConfig", () => {
  it("reads the links with what is said about each, opening in a new tab unless told otherwise", () => {
    const config = parseLinksConfig({
      title: "Useful links", description: "Where to go", columns: 2, pageSize: 3,
      items: [
        { title: "Repository", description: "The code", url: "https://github.com/me/project" },
        { url: "https://api.example.com/docs", target: "sameTab", button: { label: "Go", icon: "FiArrowRight", width: "auto" } },
      ],
    });
    expect(DEFAULT_LINK_TARGET).toBe("newTab");
    expect(config).toEqual({
      title: "Useful links", description: "Where to go", columns: 2, pageSize: 3, issues: [],
      items: [
        { title: "Repository", description: "The code", url: "https://github.com/me/project", target: "newTab", button: DEFAULT_CARD_BUTTON },
        { url: "https://api.example.com/docs", target: "sameTab", button: { ...DEFAULT_CARD_BUTTON, label: "Go", icon: "FiArrowRight", width: "auto" } },
      ],
    });
  });

  it("uses the target and the button of the configuration for every link that sets none", () => {
    const config = parseLinksConfig({
      target: "sameTab", button: { label: "Visit", iconVisible: false },
      items: [{ url: "https://a.example.com" }, { url: "https://b.example.com", target: "newTab", button: { label: "Other" } }],
    });
    expect(config.items.map(({ target, button }) => [target, button.label, button.iconVisible])).toEqual([["sameTab", "Visit", false], ["newTab", "Other", false]]);
  });

  it("refuses an address that is not http or https, so a configuration never runs a script", () => {
    const config = parseLinksConfig({
      items: [{ url: "javascript:alert(1)" }, { url: "data:text/html,x" }, { url: "/relative" }, { url: "https://" }, { title: "No address" }, { url: "https://ok.example.com" }],
    });
    expect(config.items.map((item) => item.url)).toEqual(["https://ok.example.com"]);
    expect(config.issues).toEqual([
      '"items[0].url" must be an http or https address',
      '"items[1].url" must be an http or https address',
      '"items[2].url" must be an http or https address',
      '"items[3].url" must be an http or https address',
      '"items[4].url" is required: the address the link leads to',
    ]);
  });

  it("reports a wrong target and keeps the link with the default one", () => {
    const config = parseLinksConfig({ items: [{ url: "https://a.example.com", target: "iframe" }] });
    expect(config.items[0]?.target).toBe("newTab");
    expect(config.issues).toHaveLength(1);
    expect(config.issues[0]).toContain("items[0].target");
  });

  it("reports what is missing or too long, and a configuration that is not an object", () => {
    expect(parseLinksConfig({}).issues).toEqual(['"items" is required: the list of the links']);
    expect(parseLinksConfig({ items: "x" }).issues).toEqual(['"items" must be a list']);
    expect(parseLinksConfig("x").issues).toEqual(["the configuration must be an object"]);
    const long = parseLinksConfig({ items: Array.from({ length: MAX_CARD_ITEMS + 1 }, (_, index) => ({ url: `https://example.com/${index}` })) });
    expect(long.items).toHaveLength(MAX_CARD_ITEMS);
    expect(long.issues).toEqual([`"items" keeps its first ${MAX_CARD_ITEMS} links`]);
  });
});

describe("loadLinksDocument", () => {
  const json = JSON.stringify({ title: "Links", items: [{ title: "Site", url: "https://example.com" }, { url: "https://example.org", target: "sameTab" }] });
  const expected = [["https://example.com", "newTab"], ["https://example.org", "sameTab"]];

  it("reads the same links from a configuration of every format", async () => {
    const files = {
      "docs/links.json": json,
      "docs/links.config.js": `export default ${json};`,
      "docs/links.config.ts": `const config = ${json};\nexport default config;`,
      "docs/links.xml": '<links><title>Links</title><item url="https://example.com"><title>Site</title></item><item url="https://example.org" target="sameTab"/></links>',
      "docs/links.txt": 'title = Links\nitems = [{"title": "Site", "url": "https://example.com"}, {"url": "https://example.org", "target": "sameTab"}]',
      "docs/links.ini": '; one key on each line\ntitle = Links\nitems = [{"title": "Site", "url": "https://example.com"}, {"url": "https://example.org", "target": "sameTab"}]',
    };
    for (const path of Object.keys(files)) {
      const document = await loadLinksDocument(path, reads(files));
      expect(document.issues, path).toEqual([]);
      expect(document.title, path).toBe("Links");
      expect(document.items.map((item) => [item.url, item.target]), path).toEqual(expected);
      expect(document.items[0]?.title, path).toBe("Site");
    }
  });

  it("joins the files a configuration names in extends, in the order they are named, before its own links", async () => {
    const files = {
      "docs/links.json": JSON.stringify({ extends: ["parts/shared.ini", "parts/first.xml", "parts/second.ts"], title: "Links", items: [{ url: "https://own.example.com" }] }),
      "docs/parts/shared.ini": "target = sameTab\n[button]\nlabel = Visit",
      "docs/parts/first.xml": '<links><item url="https://xml.example.com"><title>From XML</title></item></links>',
      "docs/parts/second.ts": 'export default { items: [{ url: "https://ts.example.com", target: "newTab" }] };',
    };

    const document = await loadLinksDocument("docs/links.json", reads(files));

    expect(document.issues).toEqual([]);
    expect(document.title).toBe("Links");
    expect(document.items.map((item) => [item.url, item.target, item.button.label])).toEqual([
      ["https://xml.example.com", "sameTab", "Visit"],
      ["https://ts.example.com", "newTab", "Visit"],
      ["https://own.example.com", "sameTab", "Visit"],
    ]);
    expect(document.items[0]?.title).toBe("From XML");
  });

  it("joins the files an .xml configuration names, each in an <extends> element, and the ones those name", async () => {
    const document = await loadLinksDocument("docs/links.xml", reads({
      "docs/links.xml": '<links><extends>parts/shared.ini</extends><extends>parts/first.xml</extends><title>Links</title><item url="https://own.example.com"/></links>',
      "docs/parts/shared.ini": "target = sameTab\n[button]\nlabel = Visit",
      "docs/parts/first.xml": '<links><extends><item>more.json</item></extends><item url="https://xml.example.com"><title>From XML</title></item></links>',
      "docs/parts/more.json": '{"items":[{"url":"https://json.example.com"}]}',
    }));

    expect(document.issues).toEqual([]);
    expect(document.title).toBe("Links");
    expect(document.items.map((item) => [item.url, item.target, item.button.label])).toEqual([
      ["https://json.example.com", "sameTab", "Visit"],
      ["https://xml.example.com", "sameTab", "Visit"],
      ["https://own.example.com", "sameTab", "Visit"],
    ]);
  });

  it.each([
    ["is not there", { extends: "parts/none.json" }, {}, 'links.json: "docs/parts/none.json", named in "extends" of docs/links.json, could not be read'],
    ["is outside the folder", { extends: "../other.json" }, {}, 'links.json: "../other.json", named in "extends" of docs/links.json, must be a file inside the folder of docs/links.json'],
    ["cannot be read in its format", { extends: "parts/broken.xml" }, { "docs/parts/broken.xml": "<links><item></links>" }, expect.stringMatching(/^links\.json: docs\/parts\/broken\.xml: /)],
    ["is of a format that is not accepted", { extends: "parts/links.md" }, { "docs/parts/links.md": "# Links" }, expect.stringMatching(/^links\.json: docs\/parts\/links\.md is not a configuration/)],
  ])("shows no link and names the file of extends that %s", async (_reason, config, parts, issue) => {
    const document = await loadLinksDocument("docs/links.json", reads({ "docs/links.json": JSON.stringify({ ...config, items: [{ url: "https://own.example.com" }] }), ...parts }));

    expect(document.items).toEqual([]);
    expect(document.issues).toEqual([issue]);
  });

  it("lets the number of links decide the columns when the configuration does not", async () => {
    const document = await loadLinksDocument("docs/links.json", reads({ "docs/links.json": json }));
    expect(document.columns).toBe(2);
    expect(document.pageSize).toBe(4);
  });

  it("names the file in every problem, and gives an empty list for a file that cannot be read", async () => {
    const broken = await loadLinksDocument("docs/links.json", reads({ "docs/links.json": JSON.stringify({ items: [{ url: "ftp://x" }] }) }));
    expect(broken.issues).toEqual(['links.json: "items[0].url" must be an http or https address']);
    const missing = await loadLinksDocument("docs/none.json", reads({}));
    expect(missing.items).toEqual([]);
    expect(missing.issues).toHaveLength(1);
  });
});
