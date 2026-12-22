import { describe, expect, it } from "vitest";
import { containerModeLook, resolveContainerMode } from "@/widgets/docs-shell/model/container-mode";

it("supports either fixed mode without allowing links to override it", () => {
  const modern = new URLSearchParams("containerMode=modern");
  const classic = new URLSearchParams("containerMode=classic");
  expect(resolveContainerMode({ enabled: false }, modern)).toBe("classic");
  expect(resolveContainerMode({ enabled: false, defaultMode: "modern" }, classic)).toBe("modern");
});

it("uses the configured default for invalid links and accepts an explicit classic link", () => {
  const settings = { enabled: true, defaultMode: "modern" } as const;
  expect(resolveContainerMode(settings, new URLSearchParams("containerMode=invalid"))).toBe("modern");
  expect(resolveContainerMode(settings, new URLSearchParams("containerMode=classic"))).toBe("classic");
  expect(resolveContainerMode(undefined, new URLSearchParams())).toBe("classic");
});

describe("the look of a container style", () => {
  it("adds nothing to the Classic style, whatever the Modern one is set to", () => {
    const settings = { enabled: true, modern: { header: { shadow: "none" }, menu: { docked: true, openOnLoad: true } } };
    expect(containerModeLook(settings, "classic")).toEqual({ cssVars: {}, menuDocked: false, menuOpenByDefault: false });
  });

  it("gives the Modern style its variables, with the menu over the page and closed, as the Classic style has it", () => {
    const look = containerModeLook({ modern: { header: { shadow: "none" } } }, "modern");
    expect(look.cssVars).toMatchObject({ "--modern-header-shadow": "none", "--modern-menu-item-alignment": "left" });
    expect(look.menuDocked).toBe(false);
    expect(look.menuOpenByDefault).toBe(false);
  });

  it("stands the menu beside the page, open, for a site that docks it", () => {
    const look = containerModeLook({ modern: { menu: { docked: true } } }, "modern");
    expect(look.menuDocked).toBe(true);
    expect(look.menuOpenByDefault).toBe(true);
  });

  it("keeps a floating menu closed until the reader opens it", () => {
    const look = containerModeLook({ modern: { menu: { docked: false, openOnLoad: true } } }, "modern");
    expect(look.menuDocked).toBe(false);
    expect(look.menuOpenByDefault).toBe(false);
  });

  it("starts with a menu beside the page closed when the site says so", () => {
    const look = containerModeLook({ modern: { menu: { docked: true, openOnLoad: false } } }, "modern");
    expect(look.menuDocked).toBe(true);
    expect(look.menuOpenByDefault).toBe(false);
  });

  it("draws the Modern style as a site starts with it when nothing is set", () => {
    const look = containerModeLook(undefined, "modern");
    expect(look.cssVars).toMatchObject({ "--modern-container-border-width": "0px", "--modern-page-content-max-width": "1200px" });
    expect(look.menuDocked).toBe(false);
  });

  it("places the entries of a guide in the Modern style and leaves them to the page in the Classic one", () => {
    expect(containerModeLook({ modern: { guide: { alignment: "right" } } }, "modern").guideAlignment).toBe("right");
    expect(containerModeLook(undefined, "modern").guideAlignment).toBe("left");
    expect(containerModeLook({ modern: { guide: { alignment: "right" } } }, "classic").guideAlignment).toBeUndefined();
  });
});
