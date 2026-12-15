// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { DEFAULT_HOME_MOTION, type ContentTypeRouteConfig, type HomeDocument, type HomeNavigation } from "@/entities/docs";
import { HomeContainer } from "@/widgets/docs-shell/ui/content-type-containers/home-container";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams("version=0.0.5&theme=aurora-dark&id=100"),
}));

const EMPTY: HomeDocument = { title: "My project", motion: { ...DEFAULT_HOME_MOTION, enabled: false }, align: "auto", mediaPosition: "end", fullHeight: true, actions: [], features: [], sections: [], issues: [] };

const NAVIGATION: HomeNavigation = {
  alignment: "right",
  placement: "bottom",
  display: "icon",
  previous: { label: "Overview", route: 2, style: "primary", open: "direct" },
  next: { label: "Community", url: "https://example.com/community", style: "primary", open: "newTab", icon: "FiUsers", lightCss: "color: black;", darkCss: "color: white;" },
};

const ROUTE: ContentTypeRouteConfig = { id: 100, title: { en: "Cover" } };
const FRAME = { language: "pt", fullscreenExpandLabel: "Fullscreen", fullscreenCloseLabel: "Close" } as const;

function show(navigation: HomeNavigation | undefined, props: Partial<Parameters<typeof HomeContainer>[0]> = {}) {
  return render(<HomeContainer {...FRAME} document={{ ...EMPTY, sections: [{ type: "text", title: "Why" }], navigation }} config={ROUTE} {...props} />);
}

const navigations = () => screen.queryAllByTestId("home-navigation");
const previous = () => screen.getByTestId("home-navigation-previous") as HTMLAnchorElement;
const next = () => screen.getByTestId("home-navigation-next") as HTMLAnchorElement;

beforeEach(() => {
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener: () => undefined, removeEventListener: () => undefined }));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("has no navigation on a cover that does not ask for one", () => {
  show(undefined);

  expect(navigations()).toHaveLength(0);
});

it("opens a page of the documentation in the language of the reader, and a web address beside it", () => {
  show(NAVIGATION);

  expect(Object.fromEntries(new URL(previous().href).searchParams)).toEqual({ version: "0.0.5", theme: "aurora-dark", id: "2", menu: "pt" });
  expect(previous().target).toBe("");
  expect(next().href).toBe("https://example.com/community");
  expect(next().target).toBe("_blank");
  expect(next().rel).toBe("noopener noreferrer");
});

it("is a navigation named for assistive technology, under the sections by default", () => {
  show(NAVIGATION, { langmenu: { pt: { homeNavigation: "Navegação da capa" } } as never });
  const [navigation] = navigations();

  expect(navigations()).toHaveLength(1);
  expect(navigation.tagName).toBe("NAV");
  expect(navigation.getAttribute("aria-label")).toBe("Navegação da capa");
  expect(navigation.dataset.alignment).toBe("right");
  expect(screen.getByTestId("home-section").compareDocumentPosition(navigation) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
});

it("shows icons that say where they go through their name", () => {
  show(NAVIGATION);

  expect(previous().getAttribute("aria-label")).toBe("Overview");
  expect(previous().title).toBe("Overview");
  expect(previous().textContent).toBe("");
  expect(previous().querySelector("svg")).toBeTruthy();
});

it("shows the texts alone, or the texts with the icons, when the cover asks for it", () => {
  show({ ...NAVIGATION, display: "text" });
  expect(previous().textContent).toBe("Overview");
  expect(previous().querySelector("svg")).toBeNull();
  expect(previous().hasAttribute("aria-label")).toBe(false);
  cleanup();

  show({ ...NAVIGATION, display: "both", iconSize: "1.5rem" });
  expect(next().textContent).toBe("Community");
  expect(next().querySelector("svg")).toBeTruthy();
  expect((next().querySelector("[data-icon]") as HTMLElement).style.fontSize).toBe("1.5rem");
});

it("stands above the introduction, under the sections or in both places", () => {
  show({ ...NAVIGATION, placement: "top" });
  const [top] = navigations();
  expect(navigations()).toHaveLength(1);
  expect(top.compareDocumentPosition(screen.getByTestId("home-title")) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  cleanup();

  show({ ...NAVIGATION, placement: "both" });
  expect(navigations()).toHaveLength(2);
});

it("shows one link when the cover names only one, and keeps the alignment it asks for", () => {
  show({ alignment: "between", placement: "bottom", display: "text", next: NAVIGATION.next });
  const [navigation] = navigations();

  expect(within(navigation).getAllByRole("link")).toHaveLength(1);
  expect(screen.queryByTestId("home-navigation-previous")).toBeNull();
  expect(navigation.dataset.alignment).toBe("between");
});

it("applies its own CSS and the CSS of a link for the mode in use", () => {
  show({ ...NAVIGATION, css: "gap: 2rem;", darkCss: "gap: 3rem;" }, { isDarkMode: true });
  expect(navigations()[0].style.gap).toBe("3rem");
  expect(next().style.color).toBe("white");
  cleanup();

  show({ ...NAVIGATION, css: "gap: 2rem;", darkCss: "gap: 3rem;" }, { isDarkMode: false });
  expect(navigations()[0].style.gap).toBe("2rem");
  expect(next().style.color).toBe("black");
});
