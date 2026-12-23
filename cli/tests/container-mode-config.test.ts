import { expect, it } from "vitest";
import { buildRootConfig } from "../builders/root-config-builder.mjs";
import { getModernStyleDefaults } from "../data/modern-style.mjs";

it("lets readers switch between every container style, and starts a site in Classic", () => {
  expect(buildRootConfig().site.containerMode).toMatchObject({ enabled: true, defaultMode: "classic", allowedModes: ["classic", "modern"] });
});

it("gives a site every setting of the Modern style, to be changed one by one", () => {
  const modern = getModernStyleDefaults();

  expect(Object.keys(modern).length).toBeGreaterThan(0);
  expect(buildRootConfig().site.containerMode).toHaveProperty("modern", modern);
});
