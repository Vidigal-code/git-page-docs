import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { findOutdatedConfigKeys } from "../src/config-format";
// @ts-expect-error .mjs build module has no declaration file.
import { resolveDerived } from "../layouts-config.mjs";

const REPO = path.resolve(__dirname, "../..");
const CAMEL_CASE = /^[a-z][a-zA-Z0-9]*$/;
/** Objects whose keys are identifiers chosen by the documentation author, not configuration names. */
const AUTHOR_KEYED = new Set(["accessKeys"]);

const readJson = (relativePath: string): unknown => JSON.parse(readFileSync(path.join(REPO, relativePath), "utf8"));

function nonCamelCaseKeys(value: unknown, at = ""): string[] {
  if (Array.isArray(value)) return value.flatMap((item) => nonCamelCaseKeys(item, `${at}[]`));
  if (typeof value !== "object" || value === null) return [];
  return Object.entries(value).flatMap(([key, child]) => {
    const keyPath = at ? `${at}.${key}` : key;
    const own = CAMEL_CASE.test(key) ? [] : [keyPath];
    return AUTHOR_KEYED.has(key) ? own : [...own, ...nonCamelCaseKeys(child, keyPath)];
  });
}

/** The versions the root configuration offers; a folder it does not list is never loaded. */
const rootConfig = readJson("gitpagedocs/config.json") as { site: { icons: object }; versionControl: { versions: { path: string }[] } };
const versionConfigs = rootConfig.versionControl.versions.map((version) => version.path);

const generatedFiles = [
  "gitpagedocs/config.json",
  "gitpagedocs/langs/en.json",
  "gitpagedocs/langs/pt.json",
  "gitpagedocs/langs/es.json",
  ...versionConfigs,
];

describe("configuration key naming", () => {
  it("covers the root configuration, the language bundles and every version", () => {
    expect(versionConfigs.length).toBeGreaterThan(1);
  });

  it.each(generatedFiles)("%s uses camelCase keys only", (file) => {
    expect(nonCamelCaseKeys(readJson(file))).toEqual([]);
  });

  it.each(["gitpagedocs/config.json", ...versionConfigs])("%s carries no key of an earlier format", (file) => {
    expect(findOutdatedConfigKeys(readJson(file))).toEqual([]);
  });

  it("uses camelCase keys in the layout catalog and in a generated template", () => {
    expect(nonCamelCaseKeys(readJson("gitpagelayouts/config.json"))).toEqual([]);
    const [template] = readdirSync(path.join(REPO, "gitpagelayouts/templates")).filter((name) => name.endsWith(".json"));
    expect(nonCamelCaseKeys(readJson(`gitpagelayouts/templates/${template}`))).toEqual([]);
  });
});

/** A name a text writes as code, with or without the object it belongs to, or as the key of an example. */
const WRITTEN_NAME = /`(?:[a-z]\w*\.)*([A-Za-z][\w-]*)`|"([A-Za-z][\w-]*)"\s*:/g;
/** Where an earlier name is right: the text says it is gone, or gives the type of a container as an address has it. */
const EARLIER_NAME_IS_RIGHT = /no longer read|não são mais lid|ya no se leen|`only=</;

/** Whether the viewer refuses `name` in any of the places a configuration may hold it. */
function isOutdatedName(name: string): boolean {
  const current = name.charAt(0).toLowerCase() + name.slice(1);
  if (name !== current && (name.startsWith("Icon") || current in rootConfig.site.icons)) return true;
  const everywhere = { [name]: [], site: { [name]: "" }, versionControl: { versions: [{ [name]: "" }] }, routesMd: [{ [name]: "" }], menusHeaderMd: [{ en: { [name]: "" } }] };
  // Any other name that starts in upper case is taken for an icon there: `LuDownload` is the name of a drawing.
  return findOutdatedConfigKeys(everywhere).some(({ replacement }) => replacement !== "site.icons");
}

function outdatedNamesIn(markdown: string): string[] {
  const lines = markdown.split("\n").filter((line) => !EARLIER_NAME_IS_RIGHT.test(line));
  return lines.flatMap((line) => [...line.matchAll(WRITTEN_NAME)].map(([, code, key]) => code ?? key)).filter(isOutdatedName);
}

describe("the documentation", () => {
  const newest = path.dirname(versionConfigs[0]);
  const pages = ["en", "pt", "es"].flatMap((language) => readdirSync(path.join(REPO, newest, language, "md")).map((name) => `${newest}/${language}/md/${name}`));
  const readmes = ["README.md", "CONTRIBUTING.md", "cli/README.md", "frontend/README.md", "mcp/README.md", "tools/README.md"];

  it.each([...readmes, ...pages])("%s teaches no key of an earlier format", (file) => {
    expect(outdatedNamesIn(readFileSync(path.join(REPO, file), "utf8"))).toEqual([]);
  });

  it("is searched for names written as code and as the keys of an example", () => {
    expect(outdatedNamesIn('Set `site.ProjectLink` or `LanguageSelector`.\n{ "RouteGuide": true, "routeGuide": true }')).toEqual(["ProjectLink", "LanguageSelector", "RouteGuide"]);
    expect(outdatedNamesIn("`tag` is `LuDownload`; `VersionControl` is no longer read.")).toEqual([]);
  });
});

describe("resolveDerived", () => {
  const colors = { primary: "#336699", cardBorder: "#101010" };

  it("resolves the rules of a nested tree against the palette", () => {
    const derived = { components: { button: { border: "1px solid {cardBorder}", hoverGlow: "0 0 0 3px {primary|0.5}" } } };
    expect(resolveDerived(derived, colors)).toEqual({
      components: { button: { border: "1px solid #101010", hoverGlow: "0 0 0 3px rgba(51, 102, 153, 0.5)" } },
    });
  });

  it("returns an empty tree for no rules and rejects an unknown palette token", () => {
    expect(resolveDerived({}, colors)).toEqual({});
    expect(() => resolveDerived({ components: { card: { border: "{missing}" } } }, colors)).toThrow(/Unknown palette token "missing"/);
  });
});
