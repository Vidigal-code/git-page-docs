import { describe, expect, it } from "vitest";
import { duplicateBlock, removeBlock } from "@/page-slices/create-docs/model/arrangement";
import { listComposedPages, listContainers, removeContainer } from "@/page-slices/create-docs/model/containers";
import { readPart, writePart } from "@/page-slices/create-docs/model/parts";
import type { JsonObject, Project } from "@/page-slices/create-docs/model/project";
import { official, versionOf, withVersion } from "./create-docs-fixtures";

const ADDRESS = "https://example.test/guide/";
const OPENED_BY_ADDRESS = `url:${ADDRESS}`;
const routes = (files: Project, key: string): JsonObject[] => (versionOf(files)[key] ?? []) as JsonObject[];
const opened = (files: Project, key: string): unknown[] => routes(files, key).flatMap(item => [item.en, item.pt]).flatMap(text => (text ? [(text as JsonObject).pathClick] : []));

/** A page that shows another site, which its menu item opens by the address. */
function external(): Project {
  return withVersion(official(), (config) => {
    config.routesHtml = [{ id: 2, title: { en: "Outside", pt: "Fora" }, url: { en: ADDRESS, pt: ADDRESS } }];
    config.menusHeaderHtml = [{ id: 2, en: { title: "Outside", pathClick: OPENED_BY_ADDRESS }, pt: { title: "Fora", pathClick: OPENED_BY_ADDRESS } }];
  });
}

describe("a page that shows another site, opened by its address", () => {
  it("is listed with what a menu item opens it by", () => {
    const outside = listContainers(external()).find(container => container.type === "html");
    expect(outside?.targets).toEqual({ en: OPENED_BY_ADDRESS, pt: OPENED_BY_ADDRESS, es: OPENED_BY_ADDRESS });
  });

  it("has its menu items open the page made of it and of its copy", () => {
    const copied = duplicateBlock(external(), { pageId: 2, position: 0 });
    const [page] = listComposedPages(copied.files);
    expect(opened(copied.files, "menusHeaderHtml")).toEqual([`page:${page.id}`, `page:${page.id}`]);
  });

  it("keeps its menu items when its copy is removed", () => {
    const copied = duplicateBlock(external(), { pageId: 2, position: 0 });
    const removed = removeBlock(copied.files, { pageId: copied.id, position: 1 });
    expect(routes(removed, "routesHtml").map(route => route.id)).toEqual([2]);
    expect(opened(removed, "menusHeaderHtml")).toEqual([`page:${copied.id}`, `page:${copied.id}`]);
  });

  it("keeps the menu items of an address another container still shows", () => {
    const files = withVersion(external(), (config) => {
      (config.routesHtml as JsonObject[]).push({ id: 3, title: { en: "Outside again" }, url: { en: ADDRESS } });
    });
    const removed = removeContainer(files, { type: "html", id: 3 });
    expect(opened(removed, "menusHeaderHtml")).toEqual([OPENED_BY_ADDRESS, OPENED_BY_ADDRESS]);
    // The last container that shows the address takes its menu items with it.
    expect(routes(removeContainer(removed, { type: "html", id: 2 }), "menusHeaderHtml")).toEqual([]);
  });

  it("has its menu items follow the address it is given", () => {
    const files = external();
    const ref = { kind: "container", type: "html", id: 2 } as const;
    const part = readPart(files, ref);
    const moved = "https://example.test/moved/";
    const written = writePart(files, ref, { ...part, value: { ...(part.value as JsonObject), url: { en: moved, pt: ADDRESS } } });
    expect(opened(written, "menusHeaderHtml")).toEqual([`url:${moved}`, OPENED_BY_ADDRESS]);
  });
});
