import { describe, expect, it } from "vitest";
import { resolveContainerButtons } from "@/entities/docs/lib/container-buttons/resolve-container-buttons";
import siteBaseline from "@/shared/config/site-baseline.json";

const SHIPPED = { enabled: true, alignment: "center", placement: "bottom" };
const label = { en: "Install", pt: "Instalar" };
const written = (options: unknown): never => options as never;

describe("the buttons the author of a page puts on a container", () => {
  it("stand where the site says, at the center of its end when it says nothing", () => {
    expect(siteBaseline.containerButtons).toEqual(SHIPPED);
    const items = [{ label, route: 3 }];
    expect(resolveContainerButtons(undefined, { items }, "en")).toMatchObject({ alignment: "center", placement: "bottom" });
    expect(resolveContainerButtons({ alignment: "left", placement: "top" }, { items }, "en")).toMatchObject({ alignment: "left", placement: "top" });
    expect(resolveContainerButtons({ alignment: "left" }, { alignment: "right", placement: "both", items }, "en")).toMatchObject({ alignment: "right", placement: "both" });
  });

  it("say what the language says, or else what English does", () => {
    const items = [{ label, url: { en: "https://example.com/en", pt: "https://example.com/pt" } }, { label: "Everywhere", url: "https://example.com" }];
    expect(resolveContainerButtons(undefined, { items }, "pt")?.items).toMatchObject([{ label: "Instalar", url: "https://example.com/pt" }, { label: "Everywhere", url: "https://example.com" }]);
    expect(resolveContainerButtons(undefined, { items }, "es")?.items).toMatchObject([{ label: "Install", url: "https://example.com/en" }, { label: "Everywhere" }]);
  });

  it("open a page or a heading in place, and an address in another tab, unless told otherwise", () => {
    const items = [
      { label, route: 3 },
      { label, anchor: { en: "first-steps" } },
      { label, route: 3, anchor: "first-steps", open: "newTab" as const },
      { label, url: "https://example.com" },
      { label, url: "https://example.com", open: "sameTab" as const },
      { label, url: "https://example.com", open: "inPage" as const },
    ];
    expect(resolveContainerButtons(undefined, { items }, "en")?.items.map(item => item.open)).toEqual(["direct", "direct", "newTab", "newTab", "sameTab", "inPage"]);
  });

  it("know the place each has in the list its author wrote, whatever is left out", () => {
    const items = [{ label, route: 1, enabled: false }, { label, route: 2 }, { label }, { label, route: 4 }];
    expect(resolveContainerButtons(undefined, { items }, "en")?.items.map(item => [item.position, item.route])).toEqual([[1, 2], [3, 4]]);
  });

  it("look and are named as they are told", () => {
    const [plain, dressed] = resolveContainerButtons(undefined, {
      items: [{ label, route: 1 }, { label, route: 1, icon: "FiZap", iconPosition: "end", style: "secondary" }],
    }, "en")?.items ?? [];
    expect(plain).toEqual({ position: 0, label: "Install", iconPosition: "start", style: "primary", open: "direct", route: 1 });
    expect(dressed).toMatchObject({ icon: "FiZap", iconPosition: "end", style: "secondary" });
  });

  it.each([
    ["no address and no page", { label }],
    ["an address that runs a script", { label, url: "javascript:alert(1)" }],
    ["an address that carries a document", { label, url: "data:text/html,<p>hi</p>" }],
    ["no name and no icon", { route: 1 }],
    ["a page that is no page", { label, route: "3" }],
    ["nothing at all", null],
  ])("leave out one with %s, and say why", (_, item) => {
    const resolved = resolveContainerButtons(undefined, written({ items: [item, { label, route: 2 }] }), "en");
    expect(resolved?.items.map(({ route }) => route)).toEqual([2]);
    expect(resolved?.issues).toHaveLength(1);
  });

  it.each(["https://example.com", "http://example.com/a", "mailto:team@example.com", "tel:+5511999999999", "/guide/", "../guide", "docs/file.pdf", "?id=3", "#top"])("take the address %s", (url) => {
    expect(resolveContainerButtons(undefined, { items: [{ label, url }] }, "en")?.items).toMatchObject([{ url }]);
  });

  it("lead to the page when both a page and an address are said, whatever is said of the address", () => {
    const items = [{ label: "Go", route: 3, anchor: "far", url: "https://example.com", open: "inPage" as const }];
    expect(resolveContainerButtons(undefined, { items }, "en")?.items).toEqual([
      { position: 0, label: "Go", iconPosition: "start", style: "primary", open: "direct", route: 3, anchor: "far" },
    ]);
  });

  it("are nothing where a container has none, or where the site or the route turns them off", () => {
    const items = [{ label, route: 1 }];
    expect(resolveContainerButtons(undefined, undefined, "en")).toBeUndefined();
    expect(resolveContainerButtons(undefined, { items: [] }, "en")).toBeUndefined();
    expect(resolveContainerButtons({ enabled: false }, { items }, "en")).toBeUndefined();
    expect(resolveContainerButtons(undefined, { enabled: false, items }, "en")).toBeUndefined();
    expect(resolveContainerButtons({ enabled: false }, { enabled: true, items }, "en")?.items).toHaveLength(1);
    expect(resolveContainerButtons(undefined, written({ items: "none" }), "en")).toBeUndefined();
    expect(resolveContainerButtons(undefined, written("none"), "en")).toBeUndefined();
  });
});
