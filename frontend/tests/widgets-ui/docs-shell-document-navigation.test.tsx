// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { DocsShell } from "@/widgets/docs-shell";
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
  window.history.replaceState({}, "", "/");
  vi.stubGlobal("scrollTo", vi.fn());
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
  Element.prototype.scrollIntoView = vi.fn();
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

const control = (name: string): HTMLElement => screen.getByRole("button", { name });

it("navigates Markdown documents through labelled arrow icons and disables unavailable directions", async () => {
  const pages = makePages();
  if (!pages[0].md || !pages[1].md) throw new Error("Markdown fixtures are required");
  pages[0].md.markdownByLanguage.en = "<h1>First document</h1>";
  pages[1].md.markdownByLanguage.en = "<h1>Second document</h1>";
  const site = {
    ...makeSite(), icons: {
      documentPrevious: { reactIcon: true, tag: "FiChevronLeft" },
      documentNext: { reactIcon: true, tag: "FiChevronRight" },
    },
  };
  const config = withConfigDefaults({ ...makeConfig({ menusHeaderHtml: [] }), site });
  render(<DocsShell data={makeDocsData({ pages, config })} />);
  const previous = await screen.findByRole("button", { name: "Previous" });
  const next = screen.getByRole("button", { name: "Next" });
  expect(previous.textContent).toBe("");
  expect(next.textContent).toBe("");
  expect(previous.querySelector("svg")).not.toBeNull();
  expect(next.querySelector("svg")).not.toBeNull();
  expect(previous.getAttribute("title")).toBe("Previous");
  expect(next.getAttribute("title")).toBe("Next");
  expect(previous.matches(":disabled")).toBe(true);
  fireEvent.click(next);
  await waitFor(() => expect(screen.getByRole("heading", { name: "Second document" })).toBeTruthy());
  expect(control("Next").matches(":disabled")).toBe(true);
  fireEvent.click(control("Previous"));
  await waitFor(() => expect(screen.getByRole("heading", { name: "First document" })).toBeTruthy());
});

it.each([
  { previousEnabled: false, nextEnabled: true, previousText: "Previous", nextText: "" },
  { previousEnabled: true, nextEnabled: false, previousText: "", nextText: "Next" },
])("configures both directions independently when quick navigation is disabled ($previousEnabled/$nextEnabled)", async ({ previousEnabled, nextEnabled, previousText, nextText }) => {
  const site = {
    ...makeSite(), activeNavigation: false, icons: {
      documentPrevious: { reactIcon: previousEnabled },
      documentNext: { reactIcon: nextEnabled },
    },
  };
  const config = withConfigDefaults({ ...makeConfig(), site });
  render(<DocsShell data={makeDocsData({ config })} />);
  const previous = await screen.findByRole("button", { name: "Previous" });
  const next = screen.getByRole("button", { name: "Next" });
  expect(previous.textContent).toBe(previousText);
  expect(next.textContent).toBe(nextText);
  expect(previous.getAttribute("title")).toBe("Previous");
  expect(next.getAttribute("title")).toBe("Next");
  expect(screen.queryByRole("button", { name: "Ctrl+K" })).toBeNull();
});

it("paginates the accessible Markdown documents without including HTML pages", async () => {
  const site = makeSite({ documentNavigation: { mode: "markdown" } });
  const config = withConfigDefaults({ ...makeConfig(), site });
  render(<DocsShell data={makeDocsData({ config })} />);
  const first = await screen.findByRole("button", { name: "First page" });
  expect(first.matches(":disabled")).toBe(true);
  expect(screen.getByText("Pages 1 / 2")).toBeTruthy();
  fireEvent.click(control("Last page"));
  await screen.findByText("Pages 2 / 2");
  expect(control("Last page").matches(":disabled")).toBe(true);
  fireEvent.click(control("First page"));
  await screen.findByText("Pages 1 / 2");
  fireEvent.click(screen.getByRole("button", { name: "Next page" }));
  await screen.findByText("Pages 2 / 2");
  fireEvent.click(screen.getByRole("button", { name: "Previous page" }));
  await screen.findByText("Pages 1 / 2");
});

it.each([
  { mode: "linear" as const, next: "Next", previous: "Previous" },
  { mode: "pagination" as const, next: "Next page", previous: "Previous page" },
])("keeps the focus on the control that goes on to the next document ($mode)", async ({ mode, next, previous }) => {
  const config = withConfigDefaults({ ...makeConfig(), site: makeSite({ documentNavigation: { mode } }) });
  render(<DocsShell data={makeDocsData({ config })} />);
  const pressed = await screen.findByRole("button", { name: next });
  pressed.focus();
  fireEvent.click(pressed);
  await waitFor(() => expect(control(previous).matches(":disabled")).toBe(false));
  expect(document.activeElement).toBe(control(next));
});

it("takes the focus of nobody who opens a page from elsewhere", async () => {
  render(<DocsShell data={makeDocsData({ config: withConfigDefaults(makeConfig()) })} />);
  await screen.findByRole("button", { name: "Next" });
  const opened = screen.getAllByRole("button", { name: "Landing" })[0];
  opened.focus();
  fireEvent.click(opened);
  await waitFor(() => expect(control("Previous").matches(":disabled")).toBe(false));
  expect(control("Next").parentElement?.contains(document.activeElement)).toBe(false);
});

it("replaces linear actions only while the local Markdown pagination is active", async () => {
  const pages = makePages();
  const owner = pages[0].md;
  if (!owner) throw new Error("Markdown fixture required");
  owner.config = {
    ...owner.config, backToTop: { enabled: true },
    pagination: { replaceDocumentNavigation: true, items: [{ routeId: 1 }, { routeId: 2 }] },
  };
  const config = withConfigDefaults(makeConfig());
  render(<DocsShell data={makeDocsData({ pages, config })} />);
  await screen.findByText("Pages 1 / 2");
  expect(screen.queryByRole("button", { name: "Next" })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Next page" }));
  await screen.findByText("Pages 2 / 2");
  expect(screen.queryByRole("button", { name: "Previous" })).toBeNull();
});

it("includes HTML when paginating all menu destinations and respects control overrides", async () => {
  const site = makeSite({ documentNavigation: { mode: "pagination" }, containerPagination: { controls: { previous: false } } });
  const config = withConfigDefaults({ ...makeConfig(), site });
  render(<DocsShell data={makeDocsData({ config })} />);
  await screen.findByText("Pages 1 / 3");
  expect(screen.queryByRole("button", { name: "Previous page" })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Last page" }));
  await screen.findByText("Pages 3 / 3");
  expect(screen.getByTitle("HTML content")).toBeTruthy();
});
