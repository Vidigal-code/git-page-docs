// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { ContentTypeRouteConfig, DownloadsDocument, LinksDocument } from "@/entities/docs";
import { ShellHostProvider, type HostedCard, type HostedCardList, type ShellHost } from "@/widgets/docs-shell";
import { DownloadsContainer } from "@/widgets/docs-shell/ui/content-type-containers/downloads-container";
import { LinksContainer } from "@/widgets/docs-shell/ui/content-type-containers/links-container";

const BUTTON = { iconVisible: true, width: "full" } as const;
const FRAME = { language: "en", fullscreenExpandLabel: "Fullscreen", fullscreenCloseLabel: "Close" } as const;
const ROUTE: ContentTypeRouteConfig = { id: 110 };

const LINKS: LinksDocument = {
  columns: 2,
  pageSize: 4,
  items: [
    { url: "https://example.test/code", target: "newTab", button: BUTTON, title: "Repository" },
    { url: "https://example.test/docs/", target: "newTab", button: BUTTON },
  ],
  issues: [],
};

const DOWNLOADS: DownloadsDocument = {
  columns: 1,
  pageSize: 4,
  items: [{ url: "/files/guide.pdf", fileName: "guide.pdf", button: BUTTON, title: "Guide" }, { url: "/files/data.zip", fileName: "data.zip", button: BUTTON }],
  issues: [],
};

/** A host that says, inside each card and under each list, what it was told about it. */
function host(): ShellHost & { cards: HostedCard[]; lists: HostedCardList[] } {
  const cards: HostedCard[] = [];
  const lists: HostedCardList[] = [];
  return {
    cards,
    lists,
    cardControls: (card) => {
      cards.push(card);
      return <span data-testid="card-controls">{`${card.position}: ${card.name}`}</span>;
    },
    cardListControls: (list) => {
      lists.push(list);
      return <button type="button">{`add to ${list.type} ${list.routeId}`}</button>;
    },
  };
}

beforeEach(() => {
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener: () => undefined, removeEventListener: () => undefined }));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("puts the controls of its host inside each link, told its place and what it is called, and under the list", () => {
  const hosting = host();
  render(<ShellHostProvider value={hosting}><LinksContainer {...FRAME} document={LINKS} config={ROUTE} /></ShellHostProvider>);

  const cards = screen.getAllByTestId("link-item");
  expect(cards.map(card => within(card).getByTestId("card-controls").textContent)).toEqual(["0: Repository", "1: example.test/docs/"]);
  // What the host adds comes first in the card, above what the card says.
  expect(cards[0].firstElementChild).toBe(within(cards[0]).getByTestId("card-controls"));
  expect(hosting.cards[0]).toEqual({ type: "links", routeId: 110, position: 0, name: "Repository" });
  expect(screen.getByRole("button", { name: "add to links 110" })).toBeTruthy();
  expect(hosting.lists.at(-1)).toEqual({ type: "links", routeId: 110 });
});

it("tells its host the place a card has in the file, which an entry the list left out does not change", () => {
  const hosting = host();
  render(<ShellHostProvider value={hosting}><LinksContainer {...FRAME} document={{ ...LINKS, places: [1, 4] }} config={ROUTE} /></ShellHostProvider>);

  expect(screen.getAllByTestId("card-controls").map(controls => controls.textContent)).toEqual(["1: Repository", "4: example.test/docs/"]);
});

it("does the same for the files to download, each called by its title or else by its file", () => {
  const hosting = host();
  render(<ShellHostProvider value={hosting}><DownloadsContainer {...FRAME} document={DOWNLOADS} config={{ id: 90 }} /></ShellHostProvider>);

  expect(screen.getAllByTestId("card-controls").map(controls => controls.textContent)).toEqual(["0: Guide", "1: data.zip"]);
  expect(hosting.cards[1]).toEqual({ type: "downloads", routeId: 90, position: 1, name: "data.zip" });
  expect(screen.getByRole("button", { name: "add to downloads 90" })).toBeTruthy();
});

it("keeps the controls of the list under a list with no card yet, for its host to give it one", () => {
  render(<ShellHostProvider value={host()}><LinksContainer {...FRAME} document={{ ...LINKS, items: [] }} config={ROUTE} /></ShellHostProvider>);

  expect(screen.queryByTestId("link-item")).toBeNull();
  expect(screen.getByRole("button", { name: "add to links 110" })).toBeTruthy();
});

it("draws a list as it is where it has no host, and where its host puts nothing in it", () => {
  const { unmount } = render(<LinksContainer {...FRAME} document={LINKS} config={ROUTE} />);
  expect(screen.getAllByTestId("link-item")).toHaveLength(2);
  expect(screen.queryByTestId("card-controls")).toBeNull();
  unmount();

  render(<ShellHostProvider value={{}}><LinksContainer {...FRAME} document={LINKS} config={ROUTE} /></ShellHostProvider>);
  expect(screen.getAllByTestId("link-item")).toHaveLength(2);
  expect(screen.queryByRole("button", { name: /^add to/ })).toBeNull();
});
