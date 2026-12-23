// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { DocsShell, ShellHostProvider } from "@/widgets/docs-shell";
import { makeConfig, makeDocsData, makeSite } from "../widgets-model/fixtures";
import type { LoadedDocsData, SiteConfig } from "@/entities/docs";

const navigation = vi.hoisted(() => ({ params: new URLSearchParams() }));
vi.mock("next/navigation", () => ({
  useSearchParams: () => navigation.params,
  usePathname: () => "/",
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}));

const FILE = "contextjsondocs.json";
const FOLDERS = { en: "/docs/v1/en/jsoncontext/", pt: "/docs/v1/pt/jsoncontext/" };
const CONTEXT = JSON.stringify({ format: "gitpagedocs-json-context", formatVersion: 1, language: "en", version: "1.0.0", pages: [{ id: 1 }] });
const PUBLIC_KEY = "door-0123456789";
const STORED_KEY = "git-page-docs:docs-access:demo-docs";

const fetched = vi.fn<typeof fetch>(async () => new Response(CONTEXT, { status: 200 }));
const requested = (): string[] => fetched.mock.calls.map(([address]) => String(address));
/** Whether the documentation itself is drawn: only it has the buttons of the menu. */
const showsDocumentation = (): boolean => screen.queryAllByRole("button", { name: "Menu" }).length > 0;
/** The view of the JSON context is read and prepared the first time an address asks for it, which takes a while under test. */
const ARRIVAL = { timeout: 30_000 };
/** What a case that waits for the view is given: its arrival, and what the case does after it. */
const WITH_ARRIVAL = { timeout: 2 * ARRIVAL.timeout };
/** The JSON context that is shown, once its view arrived. */
const shownContext = (): Promise<HTMLElement> => screen.findByTestId("json-context-view", undefined, ARRIVAL);

function documentation(site: Partial<SiteConfig> = {}): LoadedDocsData {
  return makeDocsData({ config: makeConfig({ site: makeSite({ aiChatEnabled: false, ...site }) }), jsonContextFolders: FOLDERS });
}

function open(query: string): void {
  navigation.params = new URLSearchParams(query);
  window.history.replaceState({}, "", `/?${query}`);
}

beforeEach(() => {
  localStorage.clear();
  fetched.mockClear();
  vi.stubGlobal("fetch", fetched);
  vi.stubGlobal("scrollTo", vi.fn());
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query, addEventListener: vi.fn(), removeEventListener: vi.fn(), addListener: vi.fn(), removeListener: vi.fn() }));
});

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

it("shows the JSON context of the language being read in place of the pages", WITH_ARRIVAL, async () => {
  open(`lang=en&id=1&jsoncontext=${FILE}`);
  render(<DocsShell data={documentation()} />);

  const view = await shownContext();
  await waitFor(() => expect(view.getAttribute("data-status")).toBe("ready"));
  expect(requested()).toContain(`${FOLDERS.en}${FILE}`);
  expect(screen.getByTestId("json-context-text").textContent).toBe(CONTEXT);
  expect(showsDocumentation()).toBe(false);
});

it("shows it as the file itself, the text and nothing else, in a site that says nothing of how", WITH_ARRIVAL, async () => {
  open(`lang=en&id=1&jsoncontext=${FILE}`);
  render(<DocsShell data={documentation()} />);

  const view = await shownContext();
  await waitFor(() => expect(view.getAttribute("data-status")).toBe("ready"));
  expect(view.getAttribute("data-view")).toBe("file");
  expect(view.textContent).toBe(CONTEXT);
});

it("shows it in a page of the site when the site asks for one, and as the address says before the site", WITH_ARRIVAL, async () => {
  open(`lang=en&id=1&jsoncontext=${FILE}`);
  render(<DocsShell data={documentation({ jsonContext: { view: "page" } })} />);
  expect((await shownContext()).getAttribute("data-view")).toBe("page");
  expect(screen.getByRole("heading", { level: 1, name: "JSON context" })).toBeTruthy();
  cleanup();

  open(`lang=en&id=1&jsoncontext=${FILE}&jsoncontextview=file`);
  render(<DocsShell data={documentation({ jsonContext: { view: "page" } })} />);
  expect((await shownContext()).getAttribute("data-view")).toBe("file");
  cleanup();

  open(`lang=en&id=1&jsoncontext=${FILE}&jsoncontextview=page`);
  render(<DocsShell data={documentation()} />);
  expect((await shownContext()).getAttribute("data-view")).toBe("page");
});

it("reads the file of another language when the address names it", WITH_ARRIVAL, async () => {
  open(`lang=pt&jsoncontext=${FILE}`);
  render(<DocsShell data={documentation()} />);

  await shownContext();
  await waitFor(() => expect(requested()).toContain(`${FOLDERS.pt}${FILE}`));
});

it("reads the file of the language of the menu a page is named in, and of no other language", WITH_ARRIVAL, async () => {
  open(`menu=pt&id=1&jsoncontext=${FILE}`);
  render(<DocsShell data={documentation()} />);

  const view = await shownContext();
  await waitFor(() => expect(view.getAttribute("data-status")).toBe("ready"));
  expect(requested().filter(address => address.includes("jsoncontext"))).toEqual([`${FOLDERS.pt}${FILE}`]);
});

it("leads back, from the page, to the same address without the JSON context", WITH_ARRIVAL, async () => {
  open(`lang=en&id=1&jsoncontext=${FILE}&jsoncontextview=page`);
  render(<DocsShell data={documentation()} />);

  await shownContext();
  expect(screen.getByTestId("json-context-back").getAttribute("href")).toBe("/?lang=en&id=1");
});

it("shows the documentation when the site turned the JSON context off or the name is no file name", () => {
  open(`jsoncontext=${FILE}`);
  render(<DocsShell data={documentation({ jsonContext: { enabled: false } })} />);
  expect(showsDocumentation()).toBe(true);
  expect(screen.queryByTestId("json-context-view")).toBeNull();
  cleanup();

  open("jsoncontext=../config.json");
  render(<DocsShell data={documentation()} />);
  expect(showsDocumentation()).toBe(true);
  expect(screen.queryByTestId("json-context-view")).toBeNull();
  expect(requested().filter(address => address.includes("jsoncontext"))).toEqual([]);
});

it("asks for the password of a protected documentation before it shows the file", async () => {
  open(`jsoncontext=${FILE}`);
  render(<DocsShell data={documentation({ docsAccess: { enabled: true, publicKey: PUBLIC_KEY } })} />);

  expect(await screen.findByText("Protected documentation")).toBeTruthy();
  expect(screen.queryByTestId("json-context-view")).toBeNull();
  expect(requested().filter(address => address.includes("jsoncontext"))).toEqual([]);
});

it("shows the file of a protected documentation to a reader who opened it", WITH_ARRIVAL, async () => {
  localStorage.setItem(STORED_KEY, PUBLIC_KEY);
  open(`jsoncontext=${FILE}`);
  render(<DocsShell data={documentation({ docsAccess: { enabled: true, publicKey: PUBLIC_KEY } })} />);

  expect(await shownContext()).toBeTruthy();
});

it("keeps showing the documentation inside a page that hosts it, which edits it", () => {
  open(`jsoncontext=${FILE}`);
  render(<ShellHostProvider value={{}}><DocsShell data={documentation()} /></ShellHostProvider>);

  expect(showsDocumentation()).toBe(true);
  expect(screen.queryByTestId("json-context-view")).toBeNull();
  expect(requested().filter(address => address.includes("jsoncontext"))).toEqual([]);
});
