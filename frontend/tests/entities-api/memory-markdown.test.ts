import { describe, expect, it, vi } from "vitest";
import { loadMemoryDocsData, type LoadedDocsData, type LoadedLayouts } from "@/entities/docs";
import type { Project } from "@/page-slices/create-docs/model/project";
import { VERSION_FOLDER, official } from "../features/create-docs-fixtures";

const LAYOUTS: LoadedLayouts = { layoutsConfig: { layouts: [] }, themes: {} };
const PATH = `${VERSION_FOLDER}en/md/old.md`;

function load(files: Project, renderMarkdown?: (markdown: string) => string): Promise<LoadedDocsData | null> {
  const readFile = (path: string): string | null => {
    const body = files[path];
    return typeof body === "string" ? body : null;
  };
  return loadMemoryDocsData({ readFile, layouts: LAYOUTS, renderMarkdown });
}

async function drawn(files: Project, renderMarkdown?: (markdown: string) => string): Promise<string | undefined> {
  const data = await load(files, renderMarkdown);
  return data?.pages?.[0]?.md?.markdownByLanguage.en;
}

describe("the texts of a documentation kept in memory", () => {
  it("are drawn by the renderer of the page that edits them", async () => {
    expect(await drawn(official(), text => `<p>${text.length}</p>`)).toBe("<p>5</p>");
  });

  it("are given to it when nothing is written in them yet", async () => {
    expect(await drawn({ ...official(), [PATH]: "" }, text => `<p>${text.length}</p>`)).toBe("<p>0</p>");
  });

  it("are not when their file is missing", async () => {
    const { [PATH]: _missing, ...files } = official();
    expect(await drawn(files, () => "<p>drawn</p>")).toContain("Unable to load");
  });

  it("are drawn when they are shown and not before, each of them once", async () => {
    const render = vi.fn((text: string) => `<p>${text.length}</p>`);
    const data = await load(official(), render);
    expect(render).not.toHaveBeenCalled();
    const texts = data?.pages?.[0]?.md?.markdownByLanguage;
    expect(texts?.en).toBe("<p>5</p>");
    expect(texts?.en).toBe("<p>5</p>");
    expect(render).toHaveBeenCalledExactlyOnceWith(official()[PATH]);
  });

  it("say what is wrong at their beginning while they are loaded, and not when they are shown", async () => {
    const broken: Project = { ...official(), [PATH]: "---\ntitle: [\n---\n# Old\n" };
    await expect(load(broken)).rejects.toThrow();
    await expect(load(broken, () => "<p>drawn</p>")).rejects.toThrow();
  });

  it("are drawn as the site draws them without one", async () => {
    expect(await drawn(official())).toContain("<h1");
    expect(await drawn({ ...official(), [PATH]: "" })).toContain("Unable to load");
  });
});
