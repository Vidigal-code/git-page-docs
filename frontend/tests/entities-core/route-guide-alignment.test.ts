import { expect, it } from "vitest";
import { resolveRouteGuideAlignment } from "@/entities/docs";

it("leaves the entries of a guide where they stood when no alignment is written", () => {
  expect(resolveRouteGuideAlignment({ position: "center" })).toEqual({ wide: "center", narrow: "center" });
  expect(resolveRouteGuideAlignment({ position: "left" })).toEqual({ wide: "left", narrow: "center" });
  expect(resolveRouteGuideAlignment({ position: "right" })).toEqual({ wide: "left", narrow: "center" });
});

it.each(["left", "center", "right"] as const)("sets the entries at the %s on every screen when the route asks for it, wherever the guide stands", (alignment) => {
  for (const position of ["left", "center", "right"] as const) {
    expect(resolveRouteGuideAlignment({ position, route: alignment })).toEqual({ wide: alignment, narrow: alignment });
  }
});

it("gives a route that writes none the alignment of the site, and a route that writes one its own", () => {
  expect(resolveRouteGuideAlignment({ position: "right", site: "right" })).toEqual({ wide: "right", narrow: "right" });
  expect(resolveRouteGuideAlignment({ position: "right", site: "right", route: "left" })).toEqual({ wide: "left", narrow: "left" });
});

it.each([
  ["a name that is no alignment", "middle"],
  ["an alignment in another case", "LEFT"],
  ["a name every object has", "constructor"],
  ["a number", 1],
  ["a switch", true],
  ["nothing", null],
  ["a list", ["left"]],
])("counts %s as left out", (_, written) => {
  expect(resolveRouteGuideAlignment({ position: "left", route: written, site: "right" })).toEqual({ wide: "right", narrow: "right" });
  expect(resolveRouteGuideAlignment({ position: "center", site: written })).toEqual({ wide: "center", narrow: "center" });
});

it("sets the entries where the container style places them when neither the route nor the site says", () => {
  expect(resolveRouteGuideAlignment({ position: "center", style: "left" })).toEqual({ wide: "left", narrow: "left" });
  expect(resolveRouteGuideAlignment({ position: "right", style: "center" })).toEqual({ wide: "center", narrow: "center" });
});

it("sets the entries where the route or the site says, whatever the container style", () => {
  expect(resolveRouteGuideAlignment({ position: "center", site: "right", style: "left" })).toEqual({ wide: "right", narrow: "right" });
  expect(resolveRouteGuideAlignment({ position: "center", route: "center", site: "right", style: "left" })).toEqual({ wide: "center", narrow: "center" });
});

it("leaves the entries where they stood when the container style names no side", () => {
  expect(resolveRouteGuideAlignment({ position: "center", style: "middle" })).toEqual({ wide: "center", narrow: "center" });
  expect(resolveRouteGuideAlignment({ position: "left", style: undefined })).toEqual({ wide: "left", narrow: "center" });
});
