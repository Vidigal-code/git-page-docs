import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";

const families = vi.hoisted(() => ({ lucide: vi.fn(() => ({ LuNotInTheBaseline: () => null })), feather: vi.fn(() => ({})) }));
vi.mock("react-icons/lu", () => families.lucide());
vi.mock("react-icons/fi", () => families.feather());

import { resolveReactIconByTag } from "@/shared/lib/react-icon-tag/resolve-react-icon-by-tag";

it("draws an icon the default configuration names without fetching its family", async () => {
  const search = await resolveReactIconByTag("LuSearch");
  const pause = await resolveReactIconByTag(" FiPause ");

  expect(families.lucide).not.toHaveBeenCalled();
  expect(families.feather).not.toHaveBeenCalled();
  if (!search || !pause) throw new Error("An icon of the default configuration has no drawing");
  const markup = renderToStaticMarkup(createElement(search, { className: "icon", "aria-hidden": true }));
  expect(markup).toMatch(/^<svg[^>]* viewBox="0 0 24 24"[^>]* class="icon"[^>]*>.*<circle[^>]*><\/circle>.*<\/svg>$/);
  expect(markup).toContain('aria-hidden="true"');
  expect(await resolveReactIconByTag("LuSearch")).toBe(search);
});

it("fetches the family for an icon that is not one of them", async () => {
  expect(typeof (await resolveReactIconByTag("LuNotInTheBaseline"))).toBe("function");
  expect(families.lucide).toHaveBeenCalledTimes(1);
  expect(await resolveReactIconByTag("LuNoSuchIcon")).toBeNull();
});
