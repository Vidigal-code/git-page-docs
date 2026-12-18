import { describe, expect, it } from "vitest";
import {
  MAIN_CONFIG_EXTENSIONS,
  findMainConfigFile,
  isConfigFilePath,
  parseConfigPart,
  readConfigFile,
} from "../src/config-format";

const SITE = { site: { name: "Docs", defaultLanguage: "en", languages: { en: true, pt: false } }, versions: ["1.0.0", "0.9.0"] };

/** The same configuration written in each accepted format. */
const FORMATS: Record<string, string> = {
  "config.json": JSON.stringify(SITE),
  "config.js": `export default ${JSON.stringify(SITE)};`,
  "config.mjs": `export default ${JSON.stringify(SITE)};`,
  "config.ts": `const config = ${JSON.stringify(SITE)};\nexport default config;`,
  "config.xml": '<config><site name="Docs" defaultLanguage="en"><languages en="true" pt="false"/></site><versions><item>1.0.0</item><item>0.9.0</item></versions></config>',
  "config.txt": 'site.name = Docs\nsite.defaultLanguage = en\nsite.languages.en = true\nsite.languages.pt = false\nversions = ["1.0.0", "0.9.0"]',
  "config.ini": '; the site\n[site]\nname = Docs\ndefaultLanguage = en\n\n[site.languages]\nen = true\npt = false\n\n[]\nversions = ["1.0.0", "0.9.0"]',
};

describe("a configuration file in any format", () => {
  it.each(Object.entries(FORMATS))("reads %s into the same camelCase keys", (fileName, text) => {
    expect(readConfigFile(text, `gitpagedocs/${fileName}`)).toEqual(SITE);
  });

  it("reads a file without a known extension, or an address with a query, as JSON", () => {
    expect(readConfigFile('{"a":1}', "https://example.com/config?ref=main")).toEqual({ a: 1 });
    expect(readConfigFile('[1,2]', "list.json")).toEqual([1, 2]);
    expect(readConfigFile('<c a="1"/>', "https://example.com/config.xml?ref=main")).toEqual({ a: 1 });
  });

  it("gives null for a file that cannot be read in its format, never an exception", () => {
    expect(readConfigFile("{", "config.json")).toBeNull();
    expect(readConfigFile("<config>", "config.xml")).toBeNull();
    expect(readConfigFile("no separator", "config.ini")).toBeNull();
    expect(readConfigFile("export default fetch('x');", "config.js")).toBeNull();
  });

  it("knows which paths name a configuration file", () => {
    for (const path of ["a.json", "a.xml", "a.js", "a.mjs", "a.ts", "a.txt", "a.ini", "A.INI"]) expect(isConfigFilePath(path), path).toBe(true);
    for (const path of ["a.yaml", "a", "a.md", ""]) expect(isConfigFilePath(path), path).toBe(false);
  });
});

describe("an .ini part", () => {
  it("reads sections as the path of the keys under them, with comments and blank lines left out", () => {
    expect(parseConfigPart('# top\nname = "Top"\n[site]\nname = Docs\n; note\n[site.footer]\ntext = Made here\nlinks = [1, 2]\n', "part.ini")).toEqual({
      name: "Top", site: { name: "Docs", footer: { text: "Made here", links: [1, 2] } },
    });
  });

  it("lets a key under a section carry a path of its own", () => {
    expect(parseConfigPart("[site]\nfooter.text = Hi\n", "part.ini")).toEqual({ site: { footer: { text: "Hi" } } });
  });

  it.each([
    ["[site\nname = x", /line 1.*section/],
    ["[site..name]\nx = 1", /line 1.*not a key/],
    ["[__proto__]\nx = 1", /__proto__/],
    ["[site]\nname = a\n[site]\nname = b", /line 4.*repeated/],
    ["[site]\nname", /line 2.*key = value/],
  ])("refuses the .ini part %j", (text, message) => {
    expect(() => parseConfigPart(text, "part.ini")).toThrow(message);
  });

  it("does not read sections in a .txt part", () => {
    expect(() => parseConfigPart("[site]\nname = x", "part.txt")).toThrow(/line 1/);
  });
});

describe("the main configuration file", () => {
  const reader = (files: Record<string, string>, asked: string[] = []) => async (path: string) => {
    asked.push(path);
    return files[path] ?? null;
  };

  it("is looked for as JSON first, with one read when it is there", async () => {
    const asked: string[] = [];
    const found = await findMainConfigFile("gitpagedocs/config", reader({ "gitpagedocs/config.json": FORMATS["config.json"], "gitpagedocs/config.ini": FORMATS["config.ini"] }, asked));
    expect(found).toEqual({ path: "gitpagedocs/config.json", config: SITE });
    expect(asked).toEqual(["gitpagedocs/config.json"]);
  });

  it.each(MAIN_CONFIG_EXTENSIONS.filter((extension) => extension !== ".json"))("is found as config%s when there is no JSON one", async (extension) => {
    const found = await findMainConfigFile("gitpagedocs/config", reader({ [`gitpagedocs/config${extension}`]: FORMATS[`config${extension}`] }));
    expect(found).toEqual({ path: `gitpagedocs/config${extension}`, config: SITE });
  });

  it("takes the first format in the documented order when several exist", async () => {
    expect(MAIN_CONFIG_EXTENSIONS).toEqual([".json", ".js", ".ts", ".xml", ".txt", ".ini"]);
    const found = await findMainConfigFile("gitpagedocs/config", reader({ "gitpagedocs/config.ini": FORMATS["config.ini"], "gitpagedocs/config.xml": FORMATS["config.xml"] }));
    expect(found?.path).toBe("gitpagedocs/config.xml");
  });

  it("is null when there is none, and names the file that cannot be read", async () => {
    expect(await findMainConfigFile("gitpagedocs/config", reader({}))).toBeNull();
    expect(await findMainConfigFile("gitpagedocs/config", reader({ "gitpagedocs/config.xml": "<config>" }))).toEqual({ path: "gitpagedocs/config.xml", config: null });
  });
});
