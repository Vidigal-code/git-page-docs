import { describe, expect, it } from "vitest";
import { CONTAINER_MODES, SITE_CONFIG_DEFAULTS } from "@/entities/docs";
import { allowedContainerModes, containerModeLook, offersContainerModeChoice, resolveContainerMode, startingContainerMode } from "@/widgets/docs-shell/model/container-mode";

const asked = (mode: string): URLSearchParams => new URLSearchParams(`containerMode=${mode}`);
const EVERY_STYLE = ["classic", "modern"];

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

describe("the container styles a site allows", () => {
  it("are every style there is for a site that is made", () => {
    expect([...CONTAINER_MODES]).toEqual(EVERY_STYLE);
    expect(SITE_CONFIG_DEFAULTS.containerMode?.allowedModes).toEqual(EVERY_STYLE);
  });

  it("are every style for a site that names none there is", () => {
    expect(allowedContainerModes(undefined)).toEqual(EVERY_STYLE);
    expect(allowedContainerModes({ enabled: true, defaultMode: "modern" })).toEqual(EVERY_STYLE);
    expect(allowedContainerModes({ allowedModes: [] })).toEqual(EVERY_STYLE);
    expect(allowedContainerModes({ allowedModes: ["wide" as "modern"] })).toEqual(EVERY_STYLE);
    expect(allowedContainerModes({ allowedModes: "modern" as unknown as ["modern"] })).toEqual(EVERY_STYLE);
  });

  it("are the ones the site names, once each and in the order they are offered", () => {
    expect(allowedContainerModes({ allowedModes: ["modern"] })).toEqual(["modern"]);
    expect(allowedContainerModes({ allowedModes: ["classic"] })).toEqual(["classic"]);
    expect(allowedContainerModes({ allowedModes: ["modern", "classic", "modern"] })).toEqual(EVERY_STYLE);
    expect(allowedContainerModes({ allowedModes: ["modern", "wide" as "modern"] })).toEqual(["modern"]);
  });
});

describe("a site that allows one container style", () => {
  it("starts with it, whatever it names as the one to start with", () => {
    expect(startingContainerMode({ allowedModes: ["modern"] })).toBe("modern");
    expect(startingContainerMode({ allowedModes: ["modern"], defaultMode: "classic" })).toBe("modern");
    expect(startingContainerMode({ allowedModes: ["classic"], defaultMode: "modern" })).toBe("classic");
  });

  it("offers its readers no choice, and follows no address that names another", () => {
    const modern = { enabled: true, defaultMode: "classic", allowedModes: ["modern"] } as const;
    const classic = { enabled: true, defaultMode: "modern", allowedModes: ["classic"] } as const;

    expect(offersContainerModeChoice(modern)).toBe(false);
    expect(offersContainerModeChoice(classic)).toBe(false);
    expect(resolveContainerMode(modern, asked("classic"))).toBe("modern");
    expect(resolveContainerMode(classic, asked("modern"))).toBe("classic");
  });
});

describe("a site that allows every container style", () => {
  it("starts with the one it names, or else the first", () => {
    expect(startingContainerMode({ allowedModes: ["classic", "modern"], defaultMode: "modern" })).toBe("modern");
    expect(startingContainerMode({ allowedModes: ["modern", "classic"] })).toBe("classic");
  });

  it("offers the choice when it lets its readers choose, and follows the address then", () => {
    const chosen = { enabled: true, defaultMode: "classic", allowedModes: ["classic", "modern"] } as const;

    expect(offersContainerModeChoice(chosen)).toBe(true);
    expect(offersContainerModeChoice({ enabled: true })).toBe(true);
    expect(offersContainerModeChoice({ ...chosen, enabled: false })).toBe(false);
    expect(offersContainerModeChoice(undefined)).toBe(false);
    expect(resolveContainerMode(chosen, asked("modern"))).toBe("modern");
    expect(resolveContainerMode({ ...chosen, enabled: false }, asked("modern"))).toBe("classic");
  });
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
