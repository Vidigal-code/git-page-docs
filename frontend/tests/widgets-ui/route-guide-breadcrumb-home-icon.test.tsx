// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";

const feather = vi.hoisted(() => ({ load: vi.fn(() => ({ FiCompass: () => <svg data-testid="configured-home" /> })) }));
vi.mock("react-icons/fi", () => feather.load());

import { RouteGuideBreadcrumb } from "@/features/route-guide";
import { resolveRouteGuideIconConfig } from "@/shared/lib/resolve-site-assets";

/** Importing an icon pack takes seconds on a busy machine. */
const ICON_PACK_LOAD = { timeout: 8_000 };

afterEach(cleanup);

const breadcrumb = (site: Parameters<typeof resolveRouteGuideIconConfig>[0]) => (
  <RouteGuideBreadcrumb trail={[{ title: "Install", pathClick: "install.md", ancestorKeys: [] }]} onNavigate={() => undefined} iconConfig={resolveRouteGuideIconConfig(site, false, "")} homePathClick="intro.md" />
);

it("draws the home of a site that names no icon for it without fetching an icon family", async () => {
  render(breadcrumb({}));
  const home = screen.getByRole("button", { name: "Home" });

  expect(home.querySelector("svg")).not.toBeNull();
  // Time for an icon that had been asked for to arrive.
  await new Promise((resolve) => { setTimeout(resolve, 50); });
  expect(feather.load).not.toHaveBeenCalled();
  expect(home.querySelector("svg")).not.toBeNull();
});

it("draws the icon a site names for the home", async () => {
  render(breadcrumb({ IconRouteGuideReactIconesTag: "FiCompass" }));

  await waitFor(() => expect(screen.getByTestId("configured-home")).toBeTruthy(), ICON_PACK_LOAD);
});
