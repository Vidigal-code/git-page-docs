// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { DocsShell } from "@/widgets/docs-shell";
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
const BUTTON = "JSON context";
/** The JSON context of a language, as it is stored. */
const stored = (language: string): string => JSON.stringify({ format: "gitpagedocs-json-context", formatVersion: 1, language, version: "1.0.0", pages: [{ id: 1 }] });

const fetched = vi.fn<typeof fetch>(async (address) => {
  const language = Object.entries(FOLDERS).find(([, folder]) => String(address).startsWith(folder))?.[0];
  return language ? new Response(stored(language), { status: 200 }) : new Response("Not found", { status: 404 });
});
const requested = (): string[] => fetched.mock.calls.map(([address]) => String(address)).filter(address => address.includes("jsoncontext"));
/** The dialog is read the first time the button opens it, which takes a while under test. */
const ARRIVAL = { timeout: 30_000 };
/** What a case that waits for the dialog is given: its arrival, and what the case does after it. */
const WITH_ARRIVAL = { timeout: 2 * ARRIVAL.timeout };
const buttons = (): HTMLElement[] => screen.queryAllByRole("button", { name: BUTTON });
const openedDialog = (): Promise<HTMLElement> => screen.findByRole("dialog", { name: BUTTON }, ARRIVAL);

function documentation(site: Partial<SiteConfig> = {}, folders: LoadedDocsData["jsonContextFolders"] = FOLDERS): LoadedDocsData {
  return makeDocsData({ config: makeConfig({ site: makeSite({ aiChatEnabled: false, ...site }) }), jsonContextFolders: folders });
}

function visit(query: string): void {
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

describe("the button of the JSON context in the header of a documentation", () => {
  it("is drawn, and asks for no file until it is pressed", () => {
    visit("lang=en&id=1");
    render(<DocsShell data={documentation()} />);

    expect(buttons().length).toBeGreaterThan(0);
    expect(requested()).toEqual([]);
  });

  it("opens the file of the language being read in a dialog over the documentation", WITH_ARRIVAL, async () => {
    visit("lang=pt&id=1");
    render(<DocsShell data={documentation()} />);

    fireEvent.click(buttons()[0]);

    const dialog = await openedDialog();
    await waitFor(() => expect(within(dialog).getByTestId("json-context-dialog-text").textContent).toBe(stored("pt")));
    expect(requested()).toEqual([`${FOLDERS.pt}${FILE}`]);
    // The documentation stays where it was, under the dialog.
    expect(screen.queryAllByRole("button", { name: "Menu" }).length).toBeGreaterThan(0);
  });

  it("closes the dialog by its button", WITH_ARRIVAL, async () => {
    visit("lang=en&id=1");
    render(<DocsShell data={documentation()} />);
    fireEvent.click(buttons()[0]);
    const dialog = await openedDialog();

    fireEvent.click(within(dialog).getByRole("button", { name: "Close" }));

    await waitFor(() => expect(screen.queryByRole("dialog", { name: BUTTON })).toBeNull());
  });

  it.each([
    ["the site leaves it out of the header", { headerControls: { jsonContext: false } }, FOLDERS],
    ["the site turned the JSON context off", { jsonContext: { enabled: false } }, FOLDERS],
    ["the documentation has no place for the file", {}, {}],
  ] as const)("is not drawn when %s", (_reason, site, folders) => {
    visit("lang=en&id=1");
    render(<DocsShell data={documentation(site, folders)} />);

    expect(buttons()).toEqual([]);
    // Everything else of the header is drawn as it was.
    expect(screen.queryAllByRole("button", { name: "Menu" }).length).toBeGreaterThan(0);
  });
});
