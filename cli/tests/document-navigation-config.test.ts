import { expect, it } from "vitest";
import { buildRootConfig } from "../builders/root-config-builder.mjs";

it("generates document navigation shown, centered and drawn as icons by default", () => {
  expect(buildRootConfig().site.documentNavigation).toEqual({ enabled: true, position: "center", display: "icon" });
});
