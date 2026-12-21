import { expect, it } from "vitest";
import { composePages } from "@/entities/docs/model/compose-pages";

it("changes only the requested instance of a repeated PDF, retaining its route settings", () => {
  const pdf = { routeId: 23, config: { id: 23, backToTop: { enabled: false, display: "text" as const } }, pathPdfByLanguage: { en: "manual.pdf" } };
  const { pages } = composePages({
    pages: [{ id: 23, pdf }], pathToPageMap: {},
    definitions: [{ id: 39, blocks: [
      { id: "first", type: "pdf", routeId: 23 },
      { id: "last", type: "pdf", routeId: 23, backToTop: { enabled: true } },
    ] }],
  });
  expect(pages[1].blocks?.[1].content.config).toMatchObject({ backToTop: { enabled: true, display: "text" } });
  expect(pages[1].blocks?.[0].content).toBe(pdf);
  expect(pdf.config.backToTop.enabled).toBe(false);
});

it("ignores malformed block settings without discarding valid route values", () => {
  const pdf = { routeId: 23, config: { id: 23, backToTop: { enabled: true, iconSize: "20px" } }, pathPdfByLanguage: { en: "manual.pdf" } };
  const { pages } = composePages({
    pages: [{ id: 23, pdf }], pathToPageMap: {},
    definitions: [{ id: 39, blocks: [
      { id: "last", type: "pdf", routeId: 23, backToTop: { enabled: "false", iconSize: "", alignment: "left" } },
    ] }],
  });
  expect(pages[1].blocks?.[0].content.config).toMatchObject({ backToTop: { enabled: true, iconSize: "20px", alignment: "left" } });
});
