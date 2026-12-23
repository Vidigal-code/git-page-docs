import { describe, expect, it } from "vitest";
import { HEADER_CONTROLS, type LoadedDocsData, type SiteConfig } from "@/entities/docs";
import { offeredJsonContext } from "@/widgets/docs-shell/model/json-context-control";
import { makeConfig, makeDocsData, makeSite } from "./fixtures";

const FILE = "contextjsondocs.json";
const FOLDERS = { en: "/docs/v1/en/jsoncontext/", pt: "/docs/v1/pt/jsoncontext/" };
/** What a site that asks for a password before it shows its documentation writes. */
const PASSWORD = { enabled: true, publicKey: "door-0123456789" };

function documentation(site: Partial<SiteConfig> = {}, folders: LoadedDocsData["jsonContextFolders"] = FOLDERS): LoadedDocsData {
  return makeDocsData({ config: makeConfig({ site: makeSite(site) }), jsonContextFolders: folders });
}

describe("the JSON context a header offers", () => {
  it("is one of the controls a site keeps in its header or leaves out", () => {
    expect(HEADER_CONTROLS).toContain("jsonContext");
  });

  it("is the file of each language the documentation is written in, named as the reader reads the language", () => {
    const offered = offeredJsonContext(documentation(), "pt");

    expect(offered?.fileName).toBe(FILE);
    expect(offered?.files).toEqual([
      { language: "en", label: "Inglês", address: `${FOLDERS.en}${FILE}` },
      { language: "pt", label: "Português", address: `${FOLDERS.pt}${FILE}` },
    ]);
  });

  it("is said in the language being read, with the words the site has for it", () => {
    const langmenu = { en: { jsonContextTitle: "Everything in one file" }, pt: { jsonContextTitle: "Tudo em um arquivo" } };

    expect(offeredJsonContext(documentation({ langmenu }), "pt")?.labels.title).toBe("Tudo em um arquivo");
    expect(offeredJsonContext(documentation({ langmenu }), "en")?.labels.title).toBe("Everything in one file");
    expect(offeredJsonContext(documentation(), "en")?.labels.title).toBe("JSON context");
  });

  it("is the file the site names", () => {
    const offered = offeredJsonContext(documentation({ jsonContext: { fileName: "everything.json" } }), "en");

    expect(offered?.fileName).toBe("everything.json");
    expect(offered?.files.map(file => file.address)).toEqual([`${FOLDERS.en}everything.json`, `${FOLDERS.pt}everything.json`]);
  });

  it("leaves out a language the documentation has no place for the file in", () => {
    const offered = offeredJsonContext(documentation({}, { pt: FOLDERS.pt }), "en");

    expect(offered?.files.map(file => file.language)).toEqual(["pt"]);
  });

  it("is nothing when the site turned the JSON context off", () => {
    expect(offeredJsonContext(documentation({ jsonContext: { enabled: false } }), "en")).toBeUndefined();
  });

  it("is nothing for a site that asks for a password, which is written no file", () => {
    expect(offeredJsonContext(documentation({ docsAccess: PASSWORD }), "en")).toBeUndefined();
  });

  it("is the file of each language of such a site once it includes what only some readers may open", () => {
    const offered = offeredJsonContext(documentation({ docsAccess: PASSWORD, jsonContext: { include: { protectedPages: true } } }), "en");

    expect(offered?.files.map(file => file.language)).toEqual(["en", "pt"]);
  });

  it("is nothing for a documentation with no place for the file in any language", () => {
    expect(offeredJsonContext(documentation({}, {}), "en")).toBeUndefined();
    // A documentation with no version has no folder to speak of.
    expect(offeredJsonContext(makeDocsData({ config: makeConfig({ site: makeSite() }) }), "en")).toBeUndefined();
  });
});
