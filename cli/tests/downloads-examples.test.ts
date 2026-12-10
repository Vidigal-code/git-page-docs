import { describe, expect, it } from "vitest";
// @ts-expect-error .mjs runtime module is type-less in this package.
import { DOWNLOADS_CONFIG_FORMATS, DOWNLOADS_EXAMPLES, downloadsConfigFileName } from "../content/downloads-examples.mjs";
// @ts-expect-error .mjs runtime module is type-less in this package.
import { DOWNLOADS_ROUTE_METAS } from "../data/route-metas.mjs";
// @ts-expect-error .mjs runtime module is type-less in this package.
import { buildVersionConfig } from "../builders/version-config-builder.mjs";
// @ts-expect-error .mjs runtime module is type-less in this package.
import { DOWNLOADS_DOCS } from "../content/downloads-docs.mjs";
import { loadDownloadsDocument } from "../../frontend/src/entities/docs/lib/downloads/load-downloads-document";

const SITE_LANGUAGES = ["en", "pt", "es"] as const;
const FILE_NAMES = ["getting-started.txt", "starter-config.json", "download-icon.png", "starter-kit.zip"];
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47];
const ZIP_SIGNATURE = [0x50, 0x4b, 0x03, 0x04];
const examples = DOWNLOADS_EXAMPLES as Record<string, Record<string, string | Buffer>>;
const formats = DOWNLOADS_CONFIG_FORMATS as string[];

function load(site: string, format: string) {
  const folder = `docs/${site}/downloads`;
  const read = async (path: string) => {
    const file = examples[site][path.slice(folder.length + 1)];
    return typeof file === "string" ? file : null;
  };
  return loadDownloadsDocument(`${folder}/${downloadsConfigFileName(format)}`, read, (path) => `https://files.example.com/${path}`);
}

describe("downloads examples", () => {
  it("writes the configuration in every format it can have", () => {
    expect(formats).toEqual(["json", "config.js", "config.ts", "xml"]);
  });

  it.each(SITE_LANGUAGES.flatMap((site) => formats.map((format) => [site, format] as const)))(
    "%s: the %s configuration loads without problems and lists the four files that exist",
    async (site, format) => {
      const document = await load(site, format);

      expect(document.issues).toEqual([]);
      expect(document.columns).toBe(2);
      expect(document.title).toBeTruthy();
      expect(document.description).toBeTruthy();
      expect(document.items.map((item) => item.fileName)).toEqual(FILE_NAMES);
      for (const item of document.items) {
        expect(examples[site][item.fileName], item.fileName).toBeDefined();
        expect(item.url).toBe(`https://files.example.com/docs/${site}/downloads/${item.fileName}`);
        expect(item.title).toBeTruthy();
        expect(item.description).toBeTruthy();
        expect(item.size).toMatch(/^\d+(\.\d)? (B|KB)$/);
      }
      expect(document.items[0].button).toEqual({ icon: "FiDownload", iconVisible: true, width: "full" });
      expect(document.items[3].button).toMatchObject({ icon: "FiPackage", iconVisible: true, width: "full" });
      expect(document.items[3].button.label).toBeTruthy();
    },
  );

  it.each(SITE_LANGUAGES)("%s: every format says the same", async (site) => {
    const [first, ...others] = await Promise.all(formats.map((format) => load(site, format)));
    for (const other of others) expect(other).toEqual(first);
  });

  it("ships a real picture and a real archive, and a text in the language of the site", () => {
    for (const site of SITE_LANGUAGES) {
      expect([...(examples[site]["download-icon.png"] as Buffer).subarray(0, 4)]).toEqual(PNG_SIGNATURE);
      expect([...(examples[site]["starter-kit.zip"] as Buffer).subarray(0, 4)]).toEqual(ZIP_SIGNATURE);
      expect(JSON.parse(examples[site]["starter-config.json"] as string)).toHaveProperty("site.name");
    }
    expect(examples.pt["getting-started.txt"]).toContain("Primeiros passos");
    expect(examples.en["getting-started.txt"]).toContain("First steps");
    expect(examples.es["getting-started.txt"]).toContain("Primeros pasos");
  });

  it("registers one route and one menu entry per format, in the downloads folder of each language", () => {
    const config = buildVersionConfig("0.0.1", {}) as {
      routesDownloads: { id: number; path: Record<string, string>; title: Record<string, string> }[];
      menusHeaderDownloads: { id: number; en: { pathClick: string } }[];
      hierarchyPage: Record<string, number>;
    };
    const metas = DOWNLOADS_ROUTE_METAS as { id: number; format: string }[];

    expect(config.routesDownloads.map((route) => route.id)).toEqual(metas.map((meta) => meta.id));
    expect(config.routesDownloads.map((route) => route.path.pt)).toEqual(
      metas.map((meta) => `gitpagedocs/docs/versions/0.0.1/pt/downloads/${downloadsConfigFileName(meta.format)}`),
    );
    expect(config.routesDownloads[0].title).toEqual({ pt: "Arquivos para baixar (.json)", en: "Files to download (.json)", es: "Archivos para descargar (.json)" });
    expect(config.menusHeaderDownloads.map((menu) => menu.en.pathClick)).toEqual(metas.map((meta) => `page:${meta.id}`));
    expect(config.hierarchyPage.downloads).toBe(8);
  });

  it("explains the container in the three languages", () => {
    for (const site of SITE_LANGUAGES) {
      const page = (DOWNLOADS_DOCS as Record<string, string>)[site];
      for (const key of ["routesDownloads", "menusHeaderDownloads", "fileName", "iconVisible", "lightCss", ".config.ts", "<downloads"]) expect(page, `${site}: ${key}`).toContain(key);
    }
  });
});
