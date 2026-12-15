// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { DEFAULT_HOME_MOTION, type ContentTypeRouteConfig, type HomeAction, type HomeDocument, type HomeLinkOpen } from "@/entities/docs";
import { HomeContainer } from "@/widgets/docs-shell/ui/content-type-containers/home-container";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams("version=0.0.5&id=100"),
}));

const EMPTY: HomeDocument = { title: "My project", motion: { ...DEFAULT_HOME_MOTION, enabled: false }, align: "auto", mediaPosition: "end", fullHeight: true, actions: [], features: [], sections: [], issues: [] };
const ROUTE: ContentTypeRouteConfig = { id: 100, title: { en: "Cover" } };
const FRAME = { language: "pt", fullscreenExpandLabel: "Fullscreen", fullscreenCloseLabel: "Close" } as const;

const page = (open: HomeLinkOpen, route = 7): HomeAction => ({ label: "Open", route, style: "primary", open });

function show(cover: Partial<HomeDocument>, onOpenRoute?: (routeId: number) => boolean) {
  return render(<HomeContainer {...FRAME} document={{ ...EMPTY, ...cover }} config={ROUTE} onOpenRoute={onOpenRoute} />);
}

/** Clicks `link` and says whether the browser was left to follow its address; the test page itself never leaves. */
function click(link: HTMLElement, init: MouseEventInit = {}): boolean {
  let followed = false;
  const stay = (event: Event) => {
    followed = !event.defaultPrevented;
    event.preventDefault();
  };
  document.addEventListener("click", stay, { once: true });
  fireEvent.click(link, { button: 0, ...init });
  document.removeEventListener("click", stay);
  return followed;
}

const action = () => screen.getByTestId("home-action") as HTMLAnchorElement;

beforeEach(() => {
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener: () => undefined, removeEventListener: () => undefined }));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("shows the page of a direct action in place, and keeps its address for whoever copies it", () => {
  const onOpenRoute = vi.fn(() => true);
  show({ actions: [page("direct")] }, onOpenRoute);

  expect(new URL(action().href).searchParams.get("id")).toBe("7");
  expect(action().target).toBe("");
  expect(click(action())).toBe(false);
  expect(onOpenRoute).toHaveBeenCalledExactlyOnceWith(7);
});

it.each([
  ["with Ctrl", { ctrlKey: true }],
  ["with the command key", { metaKey: true }],
  ["with Shift", { shiftKey: true }],
  ["with Alt", { altKey: true }],
  ["with the middle button", { button: 1 }],
])("leaves a click %s to the browser", (_name, init) => {
  const onOpenRoute = vi.fn(() => true);
  show({ actions: [page("direct")] }, onOpenRoute);

  expect(click(action(), init)).toBe(true);
  expect(onOpenRoute).not.toHaveBeenCalled();
});

it("follows the address when the page cannot be shown in place", () => {
  const onOpenRoute = vi.fn(() => false);
  show({ actions: [page("direct")] }, onOpenRoute);

  expect(click(action())).toBe(true);
  expect(onOpenRoute).toHaveBeenCalledExactlyOnceWith(7);
});

it("follows the address of a direct action where the cover stands on its own", () => {
  show({ actions: [page("direct")] });

  expect(click(action())).toBe(true);
});

it("loads a page in the tab, or opens it in a new one, when the action asks for it", () => {
  const onOpenRoute = vi.fn(() => true);
  show({ actions: [page("sameTab")] }, onOpenRoute);
  expect(action().target).toBe("");
  expect(click(action())).toBe(true);
  cleanup();

  show({ actions: [page("newTab")] }, onOpenRoute);
  expect(action().target).toBe("_blank");
  expect(action().rel).toBe("noopener noreferrer");
  expect(click(action())).toBe(true);
  expect(onOpenRoute).not.toHaveBeenCalled();
});

it("loads a web address in the tab when the action asks for it", () => {
  show({ actions: [{ label: "Site", url: "https://example.com/", style: "primary", open: "sameTab" }] }, vi.fn(() => true));

  expect(action().href).toBe("https://example.com/");
  expect(action().target).toBe("");
  expect(action().rel).toBe("");
});

it("shows in place the page of a link of the navigation, of a link of a section and of a card", () => {
  const onOpenRoute = vi.fn(() => true);
  show({
    navigation: { alignment: "right", placement: "bottom", display: "icon", next: page("direct", 2) },
    sections: [
      { type: "links", links: [page("direct", 3)] },
      { type: "cards", cards: [{ title: "Start", route: 4, open: "direct" }] },
    ],
  }, onOpenRoute);

  const links = [screen.getByTestId("home-navigation-next"), screen.getByTestId("home-section-link"), within(screen.getByTestId("home-card")).getByRole("link")];

  expect(links.map((link) => click(link))).toEqual([false, false, false]);
  expect(onOpenRoute.mock.calls).toEqual([[2], [3], [4]]);
});
