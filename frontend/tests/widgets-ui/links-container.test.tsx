// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { ContentTypeRouteConfig, LinkItem, LinksDocument } from "@/entities/docs";
import { LinksContainer } from "@/widgets/docs-shell/ui/content-type-containers/links-container";
import { linkAddressLabel } from "@/widgets/docs-shell/model/link-address-label";
import { LINKS_LABEL_KEYS } from "@/widgets/docs-shell/model/links-labels";

const BUTTON = { iconVisible: true, width: "full" } as const;

function link(url: string, extras: Partial<LinkItem> = {}): LinkItem {
  return { url, target: "newTab", button: BUTTON, ...extras };
}

const DOCUMENT: LinksDocument = {
  title: "Useful links",
  description: "Where to go from here",
  columns: 2,
  pageSize: 4,
  items: [
    link("https://github.com/me/project", { title: "Repository", description: "The code" }),
    link("https://example.com/docs/?tab=1", { title: "Site", target: "sameTab", button: { label: "Go to the site", iconVisible: false, width: "auto", css: "color: red;", darkCss: "color: white;", lightCss: "color: black;" } }),
    link("https://example.org/"),
  ],
  issues: [],
};

const ROUTE: ContentTypeRouteConfig = { id: 110, titleIsVisible: true, descriptionIsVisible: true };
const FRAME = { language: "en", fullscreenExpandLabel: "Fullscreen", fullscreenCloseLabel: "Close" } as const;

function show(document: LinksDocument | undefined = DOCUMENT, props: Partial<Parameters<typeof LinksContainer>[0]> = {}) {
  return render(<LinksContainer {...FRAME} document={document} config={ROUTE} {...props} />);
}

function stubScreen(narrow: boolean) {
  vi.stubGlobal("matchMedia", () => ({ matches: narrow, addEventListener: () => undefined, removeEventListener: () => undefined }));
}

const cards = () => screen.getAllByTestId("link-item");
const buttonOf = (index: number) => within(cards()[index]).getByTestId("link-button") as HTMLAnchorElement;

beforeEach(() => stubScreen(false));
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("shows a title, a description and one card for each link, with its address", () => {
  show();
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Useful links");
  expect(screen.getByText("Where to go from here")).toBeTruthy();
  expect(cards()).toHaveLength(3);
  expect(screen.getAllByTestId("link-address").map((address) => address.textContent)).toEqual(["github.com/me/project", "example.com/docs/", "example.org"]);
  expect(within(cards()[0]).getByRole("heading", { level: 3 }).textContent).toBe("Repository");
});

it("opens a link in a new tab without giving that page a way back, or in place of the documentation", () => {
  show();
  const newTab = buttonOf(0);
  expect(newTab.tagName).toBe("A");
  expect(newTab.getAttribute("href")).toBe("https://github.com/me/project");
  expect(newTab.getAttribute("target")).toBe("_blank");
  expect(newTab.getAttribute("rel")).toBe("noopener noreferrer");
  expect(newTab.textContent).toBe("Open in a new tab");
  const sameTab = buttonOf(1);
  expect(sameTab.getAttribute("href")).toBe("https://example.com/docs/?tab=1");
  expect(sameTab.hasAttribute("target")).toBe(false);
  expect(sameTab.hasAttribute("rel")).toBe(false);
  expect(sameTab.dataset.target).toBe("sameTab");
  expect(sameTab.textContent).toBe("Go to the site");
});

it("never frames a page: the container holds no iframe", () => {
  const { container } = show();
  expect(container.querySelector("iframe")).toBeNull();
});

it("draws the button as its author set it for the mode in use", () => {
  show(DOCUMENT, { isDarkMode: true });
  expect(buttonOf(1).style.color).toBe("white");
  expect(buttonOf(1).dataset.width).toBe("auto");
  expect(buttonOf(1).querySelector("svg")).toBeNull();
  expect(buttonOf(0).querySelector("svg")).not.toBeNull();
  cleanup();
  show(DOCUMENT, { isDarkMode: false });
  expect(buttonOf(1).style.color).toBe("black");
});

it("uses the texts of the language menu", () => {
  show(DOCUMENT, { language: "pt", langmenu: { pt: { linksOpenNewTab: "Abrir em nova aba", linksOpen: "Abrir" } } as never });
  expect(buttonOf(0).textContent).toBe("Abrir em nova aba");
  expect(LINKS_LABEL_KEYS).toContain("titleHeaderMenuLinks");
});

it("says there are no links, and shows the problems of the configuration", () => {
  show({ ...DOCUMENT, items: [], issues: ['links.json: "items" must be a list'] });
  expect(screen.getByText("There are no links.")).toBeTruthy();
  expect(screen.getByText('links.json: "items" must be a list')).toBeTruthy();
  expect(screen.queryByTestId("links-pages")).toBeNull();
});

it("shows the links a page at a time on a narrow screen, and all of them on a wide one", () => {
  const eight: LinksDocument = { ...DOCUMENT, pageSize: 3, items: Array.from({ length: 8 }, (_, index) => link(`https://example.com/${index + 1}`)) };
  show(eight);
  expect(cards()).toHaveLength(8);
  expect(screen.queryByTestId("links-pages")).toBeNull();
  cleanup();
  stubScreen(true);
  show(eight);
  expect(cards()).toHaveLength(3);
  expect(screen.getByTestId("links-page-status").textContent).toBe("Page 1 / 3");
  fireEvent.click(screen.getByTestId("links-next-page"));
  expect(screen.getByTestId("links-page-status").textContent).toBe("Page 2 / 3");
  expect(screen.getAllByTestId("link-address")[0]?.textContent).toBe("example.com/4");
});

it("lays the cards out in the columns the configuration asks for, never more than the links", () => {
  const columns = () => (screen.getByRole("list") as HTMLElement).style.getPropertyValue("--card-list-columns");
  show({ ...DOCUMENT, columns: 4 });
  expect(columns()).toBe("3");
});

it("goes on drawing the same card while what it says changes", () => {
  const { rerender } = show();
  const [card] = cards();
  const renamed: LinksDocument = { ...DOCUMENT, items: DOCUMENT.items.map((item, position) => (position === 0 ? { ...item, title: "Repositor", description: "Another" } : item)) };
  rerender(<LinksContainer {...FRAME} document={renamed} config={ROUTE} />);
  // A card that was drawn from nothing again would drop what is being written in it.
  expect(cards()[0]).toBe(card);
  expect(card.textContent).toContain("Repositor");
});

it("writes an address as a reader recognizes it", () => {
  expect(linkAddressLabel("https://example.com/")).toBe("example.com");
  expect(linkAddressLabel("https://example.com:8080/a/b?x=1#y")).toBe("example.com:8080/a/b");
  expect(linkAddressLabel("not an address")).toBe("not an address");
});
