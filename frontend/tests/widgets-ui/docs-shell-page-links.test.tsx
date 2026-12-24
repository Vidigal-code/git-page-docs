// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { ContentTypeRouteConfig, LoadedPage } from "@/entities/docs";
import { DocsShell } from "@/widgets/docs-shell";
import { GUIDE, INTRO, makeConfig, makeDocsData, makeSite } from "../widgets-model/fixtures";

const navigation = vi.hoisted(() => ({ params: new URLSearchParams(), router: { replace: vi.fn(), push: vi.fn() } }));
vi.mock("next/navigation", () => ({
  useSearchParams: () => navigation.params,
  usePathname: () => "/",
  useRouter: () => navigation.router,
}));
beforeEach(() => {
  localStorage.clear();
  window.history.replaceState({}, "", "/?menu=en&lang=en&id=1");
  vi.stubGlobal("scrollTo", vi.fn());
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
  Element.prototype.scrollIntoView = vi.fn();
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

/** A page with a link to the guide in its text and, when asked for, a button that leads there. */
function renderDocs(options: Pick<ContentTypeRouteConfig, "buttons"> = {}): void {
  const text = '<h1>Introduction</h1><p>Read the <a href="?menu=en&amp;lang=en&amp;id=2">guide</a>.</p>';
  const pages: LoadedPage[] = [
    { id: 1, md: { routeId: 1, config: { id: 1, path: { en: INTRO }, ...options }, markdownByLanguage: { en: text } } },
    { id: 2, md: { routeId: 2, config: { id: 2, path: { en: GUIDE } }, markdownByLanguage: { en: "<h1>Guide overview</h1>" } } },
  ];
  render(<DocsShell data={makeDocsData({
    pages,
    pathToPageMap: { [INTRO]: { pageIndex: 0, contentType: "md" }, [GUIDE]: { pageIndex: 1, contentType: "md" } },
    config: makeConfig({
      site: makeSite({ aiChatEnabled: false, focusMode: { enabled: true } }),
      menusHeaderHtml: [],
      menusHeaderMd: [{ id: 1, en: { title: "Introduction", pathClick: INTRO } }, { id: 2, en: { title: "Guide", pathClick: GUIDE } }],
    }),
  })} />);
}

it("shows the page a link of a text leads to in place, and leaves the one being read a step back", async () => {
  renderDocs();
  const steps = window.history.length;
  fireEvent.click(await screen.findByRole("link", { name: "guide" }));

  await screen.findByRole("heading", { name: "Guide overview" });
  await waitFor(() => expect(new URLSearchParams(window.location.search).get("id")).toBe("2"));
  expect(window.history).toHaveLength(steps + 1);
  expect(screen.getByTestId("sidebar-expand"), "the menu stays closed").toBeTruthy();
});

it("shows the page a button of a container leads to the same way", async () => {
  renderDocs({ buttons: { items: [{ label: { en: "Open the guide" }, route: 2 }] } });
  const steps = window.history.length;
  fireEvent.click(await screen.findByRole("link", { name: "Open the guide" }));

  await screen.findByRole("heading", { name: "Guide overview" });
  await waitFor(() => expect(window.history).toHaveLength(steps + 1));
  expect(screen.getByTestId("sidebar-expand"), "the menu stays closed").toBeTruthy();
});

it("goes on in the reading mode when the link is pressed in it", async () => {
  renderDocs();
  fireEvent.click(await screen.findByRole("button", { name: "Focus mode" }));
  const reading = screen.getByRole("dialog", { name: "Focus mode" });
  fireEvent.click(within(reading).getByRole("link", { name: "guide" }));

  await waitFor(() => expect(within(reading).getByRole("heading", { name: "Guide overview" })).toBeTruthy());
});
