// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import type { RouteAuthorizationConfig } from "@/entities/docs";
import { useContainerPagination } from "@/widgets/docs-shell/model/use-container-pagination";
import { makeDocsData } from "./fixtures";

afterEach(cleanup);

const allowAll: (authorization: RouteAuthorizationConfig | undefined) => boolean = () => true;

function makePaginatedDocs() {
  return makeDocsData({ pages: [
    { id: 1, md: { routeId: 1, config: { id: 1, pagination: { items: [{ routeId: 1 }, { routeId: 2 }] } }, markdownByLanguage: { en: "Intro" } } },
    { id: 2, md: { routeId: 2, config: { id: 2, authorization: { requiredRoles: ["member"] } }, markdownByLanguage: { en: "Guide" } } },
  ] });
}

it("shares localized controls and site overrides even on pages without a paginated container", () => {
  const data = makeDocsData();
  data.config.site.langmenu.pt.paginationPages = "Páginas";
  data.config.site.containerPagination = { display: "text", labels: { first: "Início" } };
  const { result } = renderHook(() => useContainerPagination({ data, language: "pt", canAccess: allowAll }));
  expect(result.current.defaults).toMatchObject({ display: "text", labels: { pages: "Páginas", first: "Início" } });
});

it("retains available Markdown items across clicks and updates them when access changes", () => {
  const data = makePaginatedDocs();
  const { result, rerender } = renderHook(
    ({ canAccess }) => useContainerPagination({ data, language: "en", canAccess }),
    { initialProps: { canAccess: allowAll } },
  );
  const initial = result.current;
  act(() => result.current.select({ key: "page-1-md", index: 1 }));
  expect(result.current.pages[0].md?.routeId).toBe(2);
  expect(result.current.containers[0].items).toBe(initial.containers[0].items);
  const selected = result.current;
  act(() => result.current.select({ key: "page-1-md", index: 1 }));
  expect(result.current.pages).toBe(selected.pages);
  rerender({ canAccess: (authorization) => !authorization });
  expect(result.current.containers[0].items).toHaveLength(1);
  expect(result.current.pages[0].md?.routeId).toBe(1);
});

it("keeps the selected container page synchronized and resets it when the language changes", () => {
  const data = makePaginatedDocs();
  const { result, rerender } = renderHook(({ language }) => useContainerPagination({ data, language, canAccess: allowAll }), { initialProps: { language: "en" } });
  act(() => result.current.select({ key: "page-1-md", index: 1 }));
  expect(result.current.pages[0]?.md?.routeId).toBe(2);
  expect(result.current.containers[0]?.index).toBe(1);
  act(() => result.current.select({ key: "page-1-md", index: 99 }));
  expect(result.current.containers[0]?.index).toBe(1);
  rerender({ language: "pt" });
  expect(result.current.containers[0]?.index).toBe(0);
});
