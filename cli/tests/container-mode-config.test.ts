import { expect, it } from "vitest";
import { buildRootConfig } from "../builders/root-config-builder.mjs";

it("lets readers switch container borders with classic as the default", () => {
  expect(buildRootConfig().site.containerMode).toEqual({ enabled: true, defaultMode: "classic" });
});
