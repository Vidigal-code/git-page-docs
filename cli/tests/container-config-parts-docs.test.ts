import { describe, expect, it } from "vitest";
// @ts-expect-error .mjs runtime module is type-less in this package.
import { CONTAINER_CONFIG_PARTS } from "../content/container-config-parts.mjs";
import { loadCodeDocument } from "../../frontend/src/entities/docs/lib/code/load-code-document";
import { loadDownloadsDocument } from "../../frontend/src/entities/docs/lib/downloads/load-downloads-document";
import { loadHomeDocument } from "../../frontend/src/entities/docs/lib/home/load-home-document";
import { loadLinksDocument } from "../../frontend/src/entities/docs/lib/links/load-links-document";
import { loadMermaidDocument } from "../../frontend/src/entities/docs/lib/mermaid/load-mermaid-document";

type Guides = Record<string, string>;
type Reader = (path: string) => Promise<string | null>;
/** The files of one way of writing a configuration; the first one is the configuration the route names. */
type Files = Record<string, string>;
interface ContainerParts { text: Files; sections: Files; joined: Files }

const guides: Record<string, Guides> = {
  en: (await import(new URL("../content/docs-en.mjs", import.meta.url).href) as { docsEn: Guides }).docsEn,
  pt: (await import(new URL("../content/docs-pt.mjs", import.meta.url).href) as { docsPt: Guides }).docsPt,
  es: (await import(new URL("../content/docs-es.mjs", import.meta.url).href) as { docsEs: Guides }).docsEs,
};
const parts = CONTAINER_CONFIG_PARTS as Record<string, ContainerParts>;
const FOLDER = "docs/en/container";
const resolveUrl = (path: string) => path;

/** Files a configuration names that are not part of it: the program and the diagram. */
const BESIDE: Files = { "sum.py": "n = int(input())\ntotal = 0\nprint(total)\n", "flow.mmd": "flowchart LR\n  write --> build --> publish" };

/** What a container shows for the configuration `path`, by the name of its guide. */
const LOADERS: Record<string, (path: string, read: Reader) => Promise<{ issues: string[] }>> = {
  links: (path, read) => loadLinksDocument(path, read),
  downloads: (path, read) => loadDownloadsDocument(path, read, resolveUrl),
  home: (path, read) => loadHomeDocument(path, read, resolveUrl, (_provider, url) => url),
  code: (path, read) => loadCodeDocument(path, read),
  mermaid: (path, read) => loadMermaidDocument(path, read),
};

function load(container: string, files: Files) {
  const all: Files = { ...BESIDE, ...files };
  const read: Reader = async (path) => all[path.slice(FOLDER.length + 1)] ?? null;
  return LOADERS[container](`${FOLDER}/${Object.keys(files)[0]}`, read);
}

describe.each(Object.keys(LOADERS))("the guide of the %s container", (container) => {
  it("has an example for each way of writing the configuration", () => {
    const { text, sections, joined } = parts[container];

    expect(Object.keys(text)).toEqual([expect.stringMatching(/\.txt$/)]);
    expect(Object.keys(sections)).toEqual([expect.stringMatching(/\.ini$/)]);
    expect(Object.keys(joined).length).toBeGreaterThan(1);
    expect(JSON.parse(Object.values(joined)[0])).toHaveProperty("extends");
  });

  it("gives the same container from the lines of text, the sections and the files joined by extends", async () => {
    const { text, sections, joined } = parts[container];
    const fromText = await load(container, text);

    expect(fromText.issues).toEqual([]);
    expect(await load(container, sections)).toEqual(fromText);
    expect(await load(container, joined)).toEqual(fromText);
  });

  it.each(Object.keys(guides))("%s: shows every example file and tells where the rules of extends are", (language) => {
    const guide = guides[language][container];
    const { text, sections, joined } = parts[container];

    for (const [name, content] of Object.entries({ ...text, ...sections, ...joined })) {
      expect(guide, name).toContain(name);
      expect(guide, name).toContain(content.trimEnd());
    }
    for (const word of ["`.txt`", "`.ini`", "`extends`"]) expect(guide, word).toContain(word);
  });
});

it.each(Object.keys(guides))("%s: the configuration guide tells that a language extends another by its code and that a container file is joined too", (language) => {
  const guide = guides[language].configuration;

  expect(guide).toContain('{ "extends": "en", "langmenu": { "backToTop": "Top" } }');
  for (const word of ["`routesHome`", "`routesLinks`", "`routesDownloads`", "`routesCode`", "`routesMmd`"]) expect(guide, word).toContain(word);
});
