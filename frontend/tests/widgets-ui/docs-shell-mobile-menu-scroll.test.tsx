// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { DocsShell } from "@/widgets/docs-shell";
import { makeConfig, makeDocsData, makeSite } from "../widgets-model/fixtures";

const PANEL_HEIGHT = 300;
const PANEL_WIDTH = 280;
const ITEM_HEIGHT = 44;
const ITEM_TOP: Record<string, number> = { Intro: 40, Install: 600 };
const RADIO = { audioPlayerEnabled: true, audioTracks: [{ type: "youtube", url: "https://youtu.be/example" }] };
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
  vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockImplementation(function (this: HTMLElement) {
    return this.tagName === "ASIDE" ? PANEL_HEIGHT : 0;
  });
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
    if (this.tagName === "ASIDE") return new DOMRect(0, 0, PANEL_WIDTH, PANEL_HEIGHT);
    const top = ITEM_TOP[this.textContent ?? ""] ?? 0;
    return new DOMRect(0, top - (this.closest("aside")?.scrollTop ?? 0), PANEL_WIDTH, ITEM_HEIGHT);
  });
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

function openMobileMenu(): HTMLElement {
  fireEvent.click(within(screen.getByRole("banner")).getByRole("button", { name: "Menu" }));
  return screen.getAllByRole("complementary")[1];
}

it("places the radio beside chat before the close button and keeps playback when the menu reopens", async () => {
  const site = makeSite(RADIO);
  render(<DocsShell data={makeDocsData({ config: makeConfig({ site }) })} />);
  const header = within(screen.getByRole("banner"));
  await header.findByRole("button", { name: "Play background music" });
  const drawer = within(openMobileMenu());
  const radio = drawer.getByRole("button", { name: "Play background music" });
  const close = drawer.getByRole("button", { name: "Close" });
  const actions = drawer.getAllByRole("button");
  expect(actions[0]).toBe(drawer.getByRole("button", { name: "Open AI Chat" }));
  expect(actions[1]).toBe(radio);
  expect(actions[2]).toBe(close);
  fireEvent.click(radio);
  fireEvent.click(close);
  expect(header.getByRole("button", { name: "Pause background music" })).toBeTruthy();
  const reopened = within(openMobileMenu());
  fireEvent.click(reopened.getByRole("button", { name: "Pause background music" }));
  expect(header.getByRole("button", { name: "Play background music" })).toBeTruthy();
});

it("keeps the radio and close button available when chat is disabled", () => {
  const site = makeSite({ ...RADIO, aiChatEnabled: false });
  render(<DocsShell data={makeDocsData({ config: makeConfig({ site }) })} />);
  const drawer = within(openMobileMenu());
  expect(drawer.queryByTestId("ai-chat-open")).toBeNull();
  const actions = drawer.getAllByRole("button");
  expect(actions[0]).toBe(drawer.getByRole("button", { name: "Play background music" }));
  expect(actions[1]).toBe(drawer.getByRole("button", { name: "Close" }));
});

it("reveals the current document when mobile navigation opens after Next", async () => {
  render(<DocsShell data={makeDocsData({ config: makeConfig({ menusHeaderHtml: [] }) })} />);
  fireEvent.click(await screen.findByRole("button", { name: "Next" }));
  await waitFor(() => expect(screen.getByRole("complementary").querySelector('[aria-current="page"]')?.textContent).toBe("Install"));
  const drawer = openMobileMenu();
  expect(within(drawer).queryByTestId("audio-player-toggle")).toBeNull();
  await waitFor(() => expect(drawer.querySelector('[aria-current="page"]')?.textContent).toBe("Install"));
  const active = drawer.querySelector<HTMLElement>('[aria-current="page"]');
  if (!active) throw new Error("The current document must appear in the menu");
  expect(active.getBoundingClientRect().top).toBeGreaterThanOrEqual(0);
  expect(active.getBoundingClientRect().bottom).toBeLessThanOrEqual(PANEL_HEIGHT);
});
