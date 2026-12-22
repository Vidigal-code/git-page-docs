import { describe, expect, it } from "vitest";
import { JSON_CONTEXT_DIRECTORY, JSON_CONTEXT_FORMAT, DEFAULT_JSON_CONTEXT_SETTINGS } from "@gitpagedocs/tools/json-context/viewer";
import { addContainer } from "@/page-slices/create-docs/model/containers";
import { withJsonContexts } from "@/page-slices/create-docs/model/json-context";
import { blankProject, format, readConfig, root, versionDirectory, type JsonObject, type Project } from "@/page-slices/create-docs/model/project";

const LANGUAGES = ["en", "pt"];
const FILE = DEFAULT_JSON_CONTEXT_SETTINGS.fileName;

function official(): Project {
  const version = "gitpagedocs/docs/versions/9.9.9/";
  return {
    [root]: format({
      site: { name: "Official", defaultLanguage: "en", languages: { en: true, pt: true } },
      versionControl: { versions: [{ id: "9.9.9", path: `${version}config.json` }] },
    }),
    [`${version}config.json`]: format({ routesMd: [] }),
  };
}

/** A documentation written from nothing, with one text in each language. */
function written(): { files: Project; id: number } {
  return addContainer(blankProject(official(), "Mine"), { type: "md", title: "Guide", languages: LANGUAGES });
}

const contextPath = (files: Project, language: string): string => `${versionDirectory(files)}${language}/${JSON_CONTEXT_DIRECTORY}/${FILE}`;
const contextOf = (files: Project, language: string): JsonObject => JSON.parse(String(files[contextPath(files, language)])) as JsonObject;
const withSite = (files: Project, site: JsonObject): Project => {
  const config = readConfig(files, root);
  return { ...files, [root]: format({ ...config, site: { ...(config.site as JsonObject), ...site } }) };
};

describe("the JSON context of a documentation written in the studio", () => {
  it("is written for each language from the documentation as it is by now", async () => {
    const { files, id } = written();
    const exported = await withJsonContexts(files);

    for (const language of LANGUAGES) {
      const context = contextOf(exported, language);
      expect(context.format).toBe(JSON_CONTEXT_FORMAT);
      expect(context.language).toBe(language);
      expect((context.pages as JsonObject[]).map(page => page.id)).toEqual([id]);
      expect((context.pages as JsonObject[])[0].title).toBe("Guide");
    }
  });

  it("carries what a page says after it was edited", async () => {
    const { files } = written();
    const page = Object.keys(files).find(path => path.endsWith(".md") && path.includes("/en/"));
    const edited = { ...files, [String(page)]: "# Guide\n\nRead the [manual](https://example.com/manual).\n" };

    const context = contextOf(await withJsonContexts(edited), "en");
    const [only] = context.pages as JsonObject[];
    expect(only.text).toContain("Read the [manual]");
    expect(only.links).toEqual([{ url: "https://example.com/manual", text: "manual", kind: "link" }]);
  });

  it("takes the place of the one the documentation came with", async () => {
    const { files } = written();
    const stale = { ...files, [contextPath(files, "en")]: format({ format: JSON_CONTEXT_FORMAT, pages: [] }) };

    expect((contextOf(await withJsonContexts(stale), "en").pages as JsonObject[])).toHaveLength(1);
  });

  it("keeps every other file as it is and leaves the documentation being written untouched", async () => {
    const { files } = written();
    const picture = new Uint8Array([1, 2, 3]);
    const before: Project = { ...files, "gitpagedocs/picture.png": picture };
    const names = Object.keys(before);

    const exported = await withJsonContexts(before);
    expect(Object.keys(before)).toEqual(names);
    expect(exported["gitpagedocs/picture.png"]).toBe(picture);
    for (const name of names) expect(exported[name]).toBe(before[name]);
    expect(Object.keys(exported)).toHaveLength(names.length + LANGUAGES.length);
  });

  it("follows the settings of the site: the name of the file and what it carries", async () => {
    const { files } = written();
    const named = withSite(files, { jsonContext: { fileName: "ai.json", include: { menus: false } } });

    const exported = await withJsonContexts(named);
    const path = `${versionDirectory(named)}en/${JSON_CONTEXT_DIRECTORY}/ai.json`;
    expect(Object.keys(exported)).toContain(path);
    expect(Object.keys(exported)).not.toContain(contextPath(named, "en"));
    expect(JSON.parse(String(exported[path]))).not.toHaveProperty("menus");
  });

  it("writes none for a site that turns it off or asks for a password", async () => {
    const { files } = written();
    const off = withSite(files, { jsonContext: { enabled: false } });
    const locked = withSite(files, { docsAccess: { enabled: true, publicKey: "door-0123456789" } });

    expect(Object.keys(await withJsonContexts(off))).toEqual(Object.keys(off));
    expect(Object.keys(await withJsonContexts(locked))).toEqual(Object.keys(locked));
  });

  it("writes none for files that hold no documentation", async () => {
    const loose: Project = { "notes.md": "# Notes" };
    expect(await withJsonContexts(loose)).toEqual(loose);
  });
});
