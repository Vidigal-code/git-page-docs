// @vitest-environment jsdom
import { renderHook } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { useOpenRoute } from "@/widgets/docs-shell/model/use-open-route";
import { GUIDE, VIDEO_PATH, VIDEO_ROUTE_ID, makeDocsData } from "./fixtures";

function setup() {
  const onMenuClick = vi.fn();
  const { result } = renderHook(() => useOpenRoute(makeDocsData(), "en", onMenuClick));
  return { openRoute: result.current, onMenuClick };
}

it("shows the page of a route in place, with the rows of the menu that lead to it open", () => {
  const { openRoute, onMenuClick } = setup();

  expect(openRoute(2)).toBe(true);
  expect(onMenuClick).toHaveBeenCalledExactlyOnceWith(GUIDE, ["Guide-2", "Guide-Install-3"], { origin: "link" });
});

it("asks for the heading together with its page", () => {
  const { openRoute, onMenuClick } = setup();

  expect(openRoute(2, "first run")).toBe(true);
  expect(onMenuClick).toHaveBeenCalledExactlyOnceWith(GUIDE, ["Guide-2", "Guide-Install-3"], { origin: "link", heading: "first run" });
});

it("shows a page that no menu lists", () => {
  const { openRoute, onMenuClick } = setup();

  expect(openRoute(VIDEO_ROUTE_ID)).toBe(true);
  expect(onMenuClick).toHaveBeenCalledExactlyOnceWith(VIDEO_PATH, [], { origin: "link" });
});

it("answers false for an id no page has, and shows nothing", () => {
  const { openRoute, onMenuClick } = setup();

  expect(openRoute(999)).toBe(false);
  expect(onMenuClick).not.toHaveBeenCalled();
});
