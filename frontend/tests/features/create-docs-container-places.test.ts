import { describe, expect, it } from "vitest";
import { pageSettingsReader, withPageSetting, type PagePartRef } from "@/page-slices/create-docs/model/in-place/page-settings";
import { siteOf, type JsonObject, type JsonValue, type Project } from "@/page-slices/create-docs/model/project";
import { official, versionOf, withVersion } from "./create-docs-fixtures";

const said = (files: Project, ref: PagePartRef, language = "en"): Record<string, JsonValue | undefined> =>
  Object.fromEntries(pageSettingsReader(files, language)(ref).map(({ id, value }) => [id, value]));
const change = (files: Project, ref: PagePartRef, id: string, value: JsonValue, reach: "page" | "site" = "page"): Project =>
  withPageSetting(files, ref, { id: id as never, language: "en", value, reach });
const routes = (files: Project): JsonObject[] => versionOf(files).routesMd as JsonObject[];
const listed = (files: Project): JsonObject[] => (routes(files)[0].pagination as JsonObject).items as JsonObject[];

describe("the title of a page among the ones a container shows", () => {
  const COURSE = { type: "md", id: 1 } as const;
  const LESSON = { type: "md", id: 2 } as const;
  const course = (pagination: JsonObject = {}): Project => withVersion(official(), (config) => {
    config.routesMd = [
      { id: 1, title: { en: "Course" }, path: { en: "a.md" }, pagination: { items: [{ routeId: 1, title: { en: "Lesson 1", pt: "Aula 1" } }, { routeId: 2, title: { en: "Lesson 2" } }, { routeId: 3 }], ...pagination } },
      { id: 2, title: { en: "Getting started" }, description: { en: "How to start" }, path: { en: "b.md" } },
      { id: 3, title: { en: "Configuration" }, path: { en: "c.md" } },
    ];
  });

  it("is the one the container lists it with, and is written there", () => {
    const title: PagePartRef = { part: "title", container: LESSON, owner: COURSE };
    expect(said(course(), title).text).toBe("Lesson 2");
    const next = change(course(), title, "text", "The second lesson");
    expect(listed(next)[1]).toEqual({ routeId: 2, title: { en: "The second lesson" } });
    expect(routes(next)[1].title).toEqual({ en: "Getting started" });
    expect(said(next, title).text).toBe("The second lesson");
  });

  it("is the one of the list also for the container that lists itself, in each language", () => {
    const title: PagePartRef = { part: "title", container: COURSE };
    const next = change(course(), title, "text", "The first lesson");
    expect(listed(next)[0].title).toEqual({ en: "The first lesson", pt: "Aula 1" });
    expect(routes(next)[0].title).toEqual({ en: "Course" });
  });

  it("is its own where the list says none, as is its description", () => {
    const next = change(change(course(), { part: "title", container: { type: "md", id: 3 }, owner: COURSE }, "text", "Settings"), { part: "description", container: LESSON, owner: COURSE }, "text", "First steps");
    expect(routes(next)[2].title).toEqual({ en: "Settings" });
    expect(routes(next)[1].description).toEqual({ en: "First steps" });
    expect(listed(next)).toEqual(listed(course()));
  });

  it("is its own while the container does not go through its pages, by its own word or by the one of the site", () => {
    const title: PagePartRef = { part: "title", container: COURSE };
    expect(said(course({ enabled: false }), title).text).toBe("Course");
    const off = withPageSetting(course(), { part: "pagination", container: COURSE }, { id: "visible", language: "en", value: false, reach: "site" });
    expect((siteOf(off).containerPagination as JsonObject).enabled).toBe(false);
    expect(routes(change(off, title, "text", "All of it"))[0].title).toEqual({ en: "All of it" });
  });
});

describe("the way back to the top a page gives to one of its containers", () => {
  const PDF = { type: "pdf", id: 5 } as const;
  const pdfPage = (): Project => withVersion(official(), (config) => {
    config.routesPdf = [{ id: 5, title: { en: "Guide" }, pdf: { pathPdf: { en: "a.pdf" } }, backToTop: { alignment: "left" } }];
    config.pages = [{ id: 9, blocks: [{ id: "first", type: "pdf", routeId: 5 }, { id: "last", type: "pdf", routeId: 5, backToTop: { enabled: true } }] }];
  });
  const backToTop = (name: string): PagePartRef => ({ part: "containerBackToTop", container: PDF, block: { pageId: 9, name } });
  const blocks = (files: Project): JsonObject[] => (versionOf(files).pages as JsonObject[])[0].blocks as JsonObject[];
  const route = (files: Project): JsonObject => (versionOf(files).routesPdf as JsonObject[])[0];

  it("is seen where the page says it is, with the rest as its container has it", () => {
    expect(said(pdfPage(), backToTop("last"))).toMatchObject({ visible: true, align: "left" });
    expect(said(pdfPage(), backToTop("first")).visible).toBe(false);
  });

  it("is hidden where the page says it, and nowhere else", () => {
    const next = change(pdfPage(), backToTop("last"), "visible", false);
    expect(blocks(next)[1].backToTop).toEqual({ enabled: false });
    expect(route(next).backToTop).toEqual({ alignment: "left" });
    expect(said(next, backToTop("last")).visible).toBe(false);
  });

  it("is of the container for what the page does not say", () => {
    const next = change(pdfPage(), backToTop("last"), "align", "center");
    expect(route(next).backToTop).toEqual({ alignment: "center" });
    expect(blocks(next)).toEqual(blocks(pdfPage()));
  });

  it("follows every other one once that is asked", () => {
    const next = change(pdfPage(), backToTop("last"), "visible", false, "site");
    expect(blocks(next)[1]).toEqual({ id: "last", type: "pdf", routeId: 5 });
    expect(said(next, backToTop("last")).visible).toBe(false);
  });
});

describe("the guide of a document that goes from above the text to one of its sides", () => {
  const GUIDE: PagePartRef = { part: "guide", container: { type: "md", id: 1 } };

  it("is no longer as wide as the text", () => {
    const above = change(official(), GUIDE, "position", "center");
    for (const side of ["left", "right"]) {
      expect(routes(change(above, GUIDE, "position", side))[0]).toMatchObject({ routeGuideBrandPosition: side, routeGuideBrandContainerTop: false });
    }
    const every = change(change(official(), GUIDE, "position", "center", "site"), GUIDE, "position", "left", "site");
    expect(siteOf(every)).toMatchObject({ routeGuideBrandPositionDefault: "left", routeGuideBrandContainerTopDefault: false });
  });

  it("says nothing of the text where it was at a side already", () => {
    expect(routes(change(official(), GUIDE, "position", "left"))[0]).not.toHaveProperty("routeGuideBrandContainerTop");
  });
});

describe("the side of the way back to the top of a container", () => {
  const COURSE = { type: "md", id: 1 } as const;
  const paged = (change: JsonObject = {}): Project => withVersion(official(), (version) => {
    version.routesMd = [{ id: 1, title: { en: "Course" }, path: { en: "a.md" }, pagination: { items: [{ routeId: 1 }, { routeId: 2 }], ...change } }, { id: 2, path: { en: "b.md" } }];
  });
  const part: PagePartRef = { part: "containerBackToTop", container: COURSE };
  const idsOf = (files: Project, ref: PagePartRef = part): string[] => pageSettingsReader(files, "en")(ref).map(({ id }) => id);

  it("is not offered where it stands beside the pages of the container, as they do", () => {
    expect(idsOf(paged())).not.toContain("align");
    expect(idsOf(paged({ placement: "both" }))).not.toContain("align");
    expect(idsOf(paged({ placement: "top" }))).toContain("align");
    expect(idsOf(paged({ enabled: false }))).toContain("align");
    expect(idsOf(paged({ items: [] }))).toContain("align");
    expect(idsOf(paged(), { ...part, container: { type: "md", id: 2 } })).toContain("align");
  });

  it("is offered again once the pages leave the end of the container", () => {
    const files = withPageSetting(paged(), { part: "pagination", container: COURSE }, { id: "placement", value: "top", language: "en" });
    expect(idsOf(files)).toContain("align");
    expect(idsOf(withPageSetting(paged(), { part: "pagination", container: COURSE }, { id: "visible", value: false, language: "en", reach: "site" }))).toContain("align");
  });
});
