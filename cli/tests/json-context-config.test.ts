import { DEFAULT_JSON_CONTEXT_SETTINGS } from "@gitpagedocs/tools/json-context";
import { expect, it } from "vitest";
import { buildRootConfig } from "../builders/root-config-builder.mjs";

it("starts a site with every setting of the JSON context, to be changed one by one", () => {
  expect(buildRootConfig().site.jsonContext).toEqual(DEFAULT_JSON_CONTEXT_SETTINGS);
});

it("gives each site settings of its own: changing one site changes no other", () => {
  const first = buildRootConfig().site.jsonContext as { include: Record<string, boolean>; contentTypes: string[] };
  first.include.menus = false;
  first.contentTypes.length = 0;

  expect(buildRootConfig().site.jsonContext).toEqual(DEFAULT_JSON_CONTEXT_SETTINGS);
});
