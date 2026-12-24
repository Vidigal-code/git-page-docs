// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { DocsShell, ShellHostProvider, type ShellHost } from "@/widgets/docs-shell";
import { withConfigDefaults } from "@/entities/docs/lib/with-config-defaults";
import { makeConfig, makeDocsData, makePages, makeSite } from "../widgets-model/fixtures";

const navigation = vi.hoisted(() => ({ params: new URLSearchParams(), router: { replace: vi.fn(), push: vi.fn() } }));
vi.mock("next/navigation", () => ({
  useSearchParams: () => navigation.params,
  usePathname: () => "/",
  useRouter: () => navigation.router,
}));
beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal("scrollTo", vi.fn());
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
  Element.prototype.scrollIntoView = vi.fn();
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("tells the page that hosts it which page is read and in which language, and again when another page is opened", async () => {
  const pages = makePages();
  if (!pages[0].md || !pages[1].md) throw new Error("Markdown fixtures are required");
  pages[0].md.markdownByLanguage.en = "<h1>First document</h1>";
  pages[1].md.markdownByLanguage.en = "<h1>Second document</h1>";
  const site = { ...makeSite(), icons: { documentPrevious: { reactIcon: true, tag: "FiChevronLeft" }, documentNext: { reactIcon: true, tag: "FiChevronRight" } } };
  const config = withConfigDefaults({ ...makeConfig({ menusHeaderHtml: [] }), site });
  const host = { onPage: vi.fn<(pageId: number) => void>(), onLanguage: vi.fn<(language: string) => void>() } satisfies ShellHost;
  render(<ShellHostProvider value={host}><DocsShell data={makeDocsData({ pages, config })} /></ShellHostProvider>);

  await screen.findByRole("heading", { name: "First document" });
  expect(host.onPage).toHaveBeenLastCalledWith(pages[0].id);
  expect(host.onLanguage).toHaveBeenLastCalledWith("en");
  const told = host.onPage.mock.calls.length;

  fireEvent.click(screen.getByRole("button", { name: "Next" }));
  await screen.findByRole("heading", { name: "Second document" });
  // The host is told once the page is drawn, not while it is.
  await waitFor(() => expect(host.onPage).toHaveBeenLastCalledWith(pages[1].id));
  // A page is told once, when it is opened, however many times it is drawn.
  expect(host.onPage.mock.calls).toHaveLength(told + 1);
});
