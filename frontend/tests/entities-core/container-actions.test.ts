import { describe, expect, it } from "vitest";
import { resolveContainerActions } from "@/entities/docs/lib/container-actions/resolve-container-actions";
import siteBaseline from "@/shared/config/site-baseline.json";

const SHIPPED = {
  alignment: "right",
  controls: { copy: true, download: true, openAlone: true, fullscreen: true },
  icons: { copy: "FiCopy", copied: "FiCheck", download: "FiDownload", openAlone: "FiExternalLink", fullscreen: "MdFullscreen" },
  iconSize: "1.2rem",
};
/** Options as a configuration file gives them: whatever its author wrote. */
const written = (options: unknown): never => options as never;

describe("the actions above the content of a container", () => {
  it("ship as every site has them until now: all of them, at the right", () => {
    expect(siteBaseline.containerActions).toEqual(SHIPPED);
    expect(resolveContainerActions(undefined, undefined)).toEqual(SHIPPED);
  });

  it("are the ones of the site for every container, one by one", () => {
    expect(resolveContainerActions({ controls: { download: false }, icons: { copy: "FiClipboard" } }, undefined)).toEqual({
      ...SHIPPED,
      controls: { ...SHIPPED.controls, download: false },
      icons: { ...SHIPPED.icons, copy: "FiClipboard" },
    });
  });

  it("are the ones of the route for its own container, over the ones of the site", () => {
    const site = { alignment: "left", controls: { copy: false, download: false }, icons: { fullscreen: "FiMaximize" }, iconSize: "18px" } as const;
    expect(resolveContainerActions(site, { alignment: "center", controls: { copy: true }, icons: { fullscreen: "FiMaximize2" } })).toEqual({
      alignment: "center",
      controls: { ...SHIPPED.controls, copy: true, download: false },
      icons: { ...SHIPPED.icons, fullscreen: "FiMaximize2" },
      iconSize: "18px",
    });
  });

  it.each([
    [{ alignment: "middle" }],
    [{ controls: { copy: "no" } }],
    [{ controls: ["copy"] }],
    [{ icons: { copy: "  " } }],
    [{ icons: { copy: 3 } }],
    [{ iconSize: 20 }],
    ["all"],
    [null],
  ])("leave out what cannot be used: %j", (options) => {
    expect(resolveContainerActions(written(options), written(options))).toEqual(SHIPPED);
  });
});
