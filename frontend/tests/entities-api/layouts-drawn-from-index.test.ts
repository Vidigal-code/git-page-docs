import { afterEach, describe, expect, it, vi } from "vitest";
import { loadLayoutsAndThemes } from "@/entities/docs/api/layouts/load-layouts";
import { createTempWorkspace, requestedUrls, stubFetch, type TempWorkspace } from "./test-helpers";

const OFFICIAL_INDEX = "Vidigal-code/git-page-docs/main/gitpagelayouts/config.json";
const BASE = {
  shared: { author: "Team", version: "1", typography: { fontFamily: "x" }, animations: {} },
  modes: { dark: { components: { card: { padding: "24px" } } } },
  derived: { components: { header: { backgroundColor: "{cardBackground}" } } },
};
const layout = (id: string, colors?: Record<string, string>) => ({
  id, name: id, author: "t", file: `templates/${id}.json`, preview: "", supportsLightAndDarkModes: false, mode: "dark" as const,
  ...(colors ? { colors } : {}),
});
const PALETTE = { background: "#010101", cardBackground: "#020202" };
const fileTemplate = (id: string) => ({ id, colors: { background: "#from-file" }, components: {} });

describe("an index that carries what its templates are made of", () => {
  let workspace: TempWorkspace | undefined;

  afterEach(() => {
    workspace?.cleanup();
    workspace = undefined;
    vi.unstubAllGlobals();
  });

  it("gives every template without a request for its file", async () => {
    workspace = createTempWorkspace();
    const fetchSpy = stubFetch([[OFFICIAL_INDEX, { base: BASE, layouts: [layout("alpha", PALETTE), layout("beta", PALETTE)] }]]);

    const { layoutsConfig, themes, layoutsIssues } = await loadLayoutsAndThemes({ folders: {}, settings: { layoutsConfigPathOfficial: true } });

    // The page keeps the catalogue alone: what the templates were drawn from is of no more use to it.
    expect(layoutsConfig).toEqual({ layouts: [layout("alpha"), layout("beta")] });
    expect(themes.alpha).toMatchObject({ id: "alpha", colors: PALETTE, components: { header: { backgroundColor: "#020202" }, card: { padding: "24px" } } });
    expect(Object.keys(themes)).toEqual(["alpha", "beta"]);
    expect(layoutsIssues).toBeUndefined();
    expect(requestedUrls(fetchSpy).filter((url) => url.includes("/templates/"))).toEqual([]);
  });

  it("reads only the file of a layout it cannot draw", async () => {
    workspace = createTempWorkspace();
    const fetchSpy = stubFetch([
      [OFFICIAL_INDEX, { base: BASE, layouts: [layout("alpha", PALETTE), layout("beta")] }],
      ["Vidigal-code/git-page-docs/main/gitpagelayouts/templates/beta.json", fileTemplate("beta")],
    ]);

    const { themes } = await loadLayoutsAndThemes({ folders: {}, settings: { layoutsConfigPathOfficial: true } });

    expect(themes.alpha.colors.background).toBe("#010101");
    expect(themes.beta.colors.background).toBe("#from-file");
    expect(requestedUrls(fetchSpy).filter((url) => url.includes("/templates/"))).toEqual([
      "https://raw.githubusercontent.com/Vidigal-code/git-page-docs/main/gitpagelayouts/templates/beta.json",
    ]);
  });

  it("draws a layout that extends another with what that one changes, in its own colors, and lists it as any other", async () => {
    workspace = createTempWorkspace();
    const dark = { ...layout("tide-dark", PALETTE), overrides: { backgroundEffects: { enabled: true, layers: [{ id: "orbs", colors: ["{cardBackground}"], opacity: 0.2 }] } } };
    const light = { ...layout("tide-light", { background: "#FFFFFF", cardBackground: "#FAFAFA" }), extends: "tide-dark", overrides: { backgroundEffects: { layers: [{ id: "orbs", opacity: 0.1 }] } } };
    const fetchSpy = stubFetch([[OFFICIAL_INDEX, { base: BASE, layouts: [dark, light] }]]);

    const { layoutsConfig, themes } = await loadLayoutsAndThemes({ folders: {}, settings: { layoutsConfigPathOfficial: true } });

    expect(themes["tide-light"]).toMatchObject({ backgroundEffects: { enabled: true, layers: [{ id: "orbs", colors: ["#FAFAFA"], opacity: 0.1 }] } });
    expect(themes["tide-dark"]).toMatchObject({ backgroundEffects: { enabled: true, layers: [{ id: "orbs", colors: ["#020202"], opacity: 0.2 }] } });
    expect(layoutsConfig).toEqual({ layouts: [layout("tide-dark"), layout("tide-light")] });
    expect(requestedUrls(fetchSpy).filter((url) => url.includes("/templates/"))).toEqual([]);
  });

  it("reads the file of a layout that extends one its index does not have", async () => {
    workspace = createTempWorkspace();
    const fetchSpy = stubFetch([
      [OFFICIAL_INDEX, { base: BASE, layouts: [{ ...layout("tide-light", PALETTE), extends: "tide-dark" }] }],
      ["Vidigal-code/git-page-docs/main/gitpagelayouts/templates/tide-light.json", fileTemplate("tide-light")],
    ]);

    const { themes } = await loadLayoutsAndThemes({ folders: {}, settings: { layoutsConfigPathOfficial: true } });

    expect(themes["tide-light"].colors.background).toBe("#from-file");
    expect(requestedUrls(fetchSpy).filter((url) => url.includes("/templates/"))).toHaveLength(1);
  });

  it("keeps reading the files of a project whose index also says how they are drawn, so what the project changed in a file is shown", async () => {
    workspace = createTempWorkspace();
    const index = { base: BASE, layouts: [layout("alpha", PALETTE)] };
    workspace.write("gitpagelayouts/config.json", index);
    workspace.write("gitpagelayouts/templates/alpha.json", fileTemplate("alpha"));
    const fetchSpy = stubFetch([]);

    const { layoutsConfig, themes } = await loadLayoutsAndThemes({ folders: {}, settings: {} });

    expect(themes.alpha.colors.background).toBe("#from-file");
    expect(layoutsConfig).toEqual(index);
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
