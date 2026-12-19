import { expect, it } from "vitest";
import { resolveContainerBackToTop } from "@/entities/docs/lib/back-to-top/resolve-container-back-to-top";
import siteBaseline from "@/shared/config/site-baseline.json";

const SHIPPED = { minPageHeightViewports: 3, alignment: "right", display: "icon", icon: "FiArrowUp", iconSize: "20px" };

/** Options as a configuration file gives them: whatever its author wrote. */
function written(options: unknown): never {
  return options as never;
}

it("ships turned off, with the options the tests below rely on", () => {
  expect(siteBaseline.containerBackToTop).toEqual({ enabled: false, ...SHIPPED });
});

it.each([
  { site: undefined, route: undefined },
  { site: { enabled: false }, route: undefined },
  { site: undefined, route: { minPageHeightViewports: 2, alignment: "left" as const } },
])("is off until the site or the route turns it on: %j", (sources) => {
  expect(resolveContainerBackToTop(sources)).toBeUndefined();
});

it("is turned on by a route for its own container, with the options of the site for the rest", () => {
  expect(resolveContainerBackToTop({ site: undefined, route: { enabled: true } })).toEqual(SHIPPED);
  expect(resolveContainerBackToTop({ site: { enabled: false, alignment: "left", display: "text" }, route: { enabled: true } }))
    .toEqual({ ...SHIPPED, alignment: "left", display: "text" });
});

it("is turned on by the site for every container, and turned off by a route for its own", () => {
  expect(resolveContainerBackToTop({ site: { enabled: true }, route: undefined })).toEqual(SHIPPED);
  expect(resolveContainerBackToTop({ site: { enabled: true }, route: { alignment: "center" } })).toEqual({ ...SHIPPED, alignment: "center" });
  expect(resolveContainerBackToTop({ site: { enabled: true }, route: { enabled: false } })).toBeUndefined();
});

it("takes each option of the route over the one of the site", () => {
  const site = { enabled: true, minPageHeightViewports: 5, alignment: "left", display: "text", icon: "FiChevronsUp", iconSize: "24px" } as const;
  expect(resolveContainerBackToTop({ site, route: { minPageHeightViewports: 2, alignment: "center", display: "icon", icon: "FiArrowUpCircle", iconSize: "1.5rem" } }))
    .toEqual({ minPageHeightViewports: 2, alignment: "center", display: "icon", icon: "FiArrowUpCircle", iconSize: "1.5rem" });
  expect(resolveContainerBackToTop({ site, route: { icon: "FiArrowUpCircle" } }))
    .toEqual({ minPageHeightViewports: 5, alignment: "left", display: "text", icon: "FiArrowUpCircle", iconSize: "24px" });
});

it.each([
  ["minPageHeightViewports", 1],
  ["minPageHeightViewports", 0],
  ["minPageHeightViewports", -4],
  ["minPageHeightViewports", Number.NaN],
  ["minPageHeightViewports", Number.POSITIVE_INFINITY],
  ["minPageHeightViewports", "4"],
  ["alignment", "middle"],
  ["alignment", 2],
  ["display", "image"],
  ["display", true],
  ["icon", ""],
  ["icon", "   "],
  ["icon", 42],
  ["iconSize", ""],
  ["iconSize", 20],
  ["iconSize", null],
])("replaces the %s a route cannot use (%j) with the one of the site, and then with the shipped one", (option, value) => {
  const site = { minPageHeightViewports: 5, alignment: "left", display: "text", icon: "FiChevronsUp", iconSize: "24px" };
  const route = written({ enabled: true, [option]: value });
  expect(resolveContainerBackToTop({ site: written(site), route })).toEqual(site);
  expect(resolveContainerBackToTop({ site: written({ [option]: value }), route })).toEqual(SHIPPED);
});

it.each(["true", 1, null, "yes"])("does not read %j as a switch", (enabled) => {
  expect(resolveContainerBackToTop({ site: undefined, route: written({ enabled }) })).toBeUndefined();
  expect(resolveContainerBackToTop({ site: { enabled: true }, route: written({ enabled }) })).toEqual(SHIPPED);
});

it.each([null, true, "enabled", 3, ["enabled"]])("leaves out options that are not a group of keys: %j", (options) => {
  expect(resolveContainerBackToTop({ site: written(options), route: written(options) })).toBeUndefined();
  expect(resolveContainerBackToTop({ site: written(options), route: { enabled: true } })).toEqual(SHIPPED);
  expect(resolveContainerBackToTop({ site: { enabled: true, alignment: "left" }, route: written(options) })).toEqual({ ...SHIPPED, alignment: "left" });
});

it.each([
  [{ placement: "bottom", alignment: "left" }, "left"],
  [{ placement: "both", alignment: "center" }, "center"],
  [{ alignment: "left" }, "left"],
  [{ placement: "bottom" }, "right"],
  [{ placement: "bottom", alignment: "middle" }, "right"],
])("stands where the pagination that closes its container does: %j", (pagination, alignment) => {
  const settings = resolveContainerBackToTop({ site: undefined, route: { enabled: true, alignment: "center" }, pagination: written(pagination) });
  expect(settings?.alignment).toBe(alignment);
});

it.each([undefined, { placement: "top", alignment: "left" }])("stands where it is set when no pagination closes its container: %j", (pagination) => {
  const settings = resolveContainerBackToTop({ site: undefined, route: { enabled: true, alignment: "center" }, pagination: written(pagination) });
  expect(settings?.alignment).toBe("center");
});
