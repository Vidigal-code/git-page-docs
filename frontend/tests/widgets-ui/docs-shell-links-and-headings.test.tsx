// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ContentTypeRouteConfig, GitPageDocsConfig, LoadedPage } from "@/entities/docs";
import { DocsShell } from "@/widgets/docs-shell";
import { GUIDE, INTRO, makeConfig, makeDocsData, makeSite } from "../widgets-model/fixtures";

const router = vi.hoisted(() => ({ replace: vi.fn(), push: vi.fn() }));
// The address as the router of the site gives it: read again whenever the reader goes back or forward.
vi.mock("next/navigation", async () => {
  const { useMemo, useSyncExternalStore } = await import("react");
  const subscribe = (changed: () => void) => {
    window.addEventListener("popstate", changed);
    return () => window.removeEventListener("popstate", changed);
  };
  return {
    useSearchParams: () => {
      const search = useSyncExternalStore(subscribe, () => window.location.search);
      return useMemo(() => new URLSearchParams(search), [search]);
    },
    usePathname: () => "/",
    useRouter: () => router,
  };
});

const scrolledTo = (): Element[] => vi.mocked(Element.prototype.scrollIntoView).mock.contexts as Element[];
const query = (name: string): string | null => new URLSearchParams(window.location.search).get(name);
const link = (href: string, text: string): string => `<a href="${href.replaceAll("&", "&amp;")}">${text}</a>`;

const INTRO_TEXT = [
  '<h1 id="introduction">Introduction</h1>',
  `<p>${link("?menu=en&lang=en&id=2", "guide")} ${link("?menu=en&lang=en&id=2#setup", "set up")} ${link("#setup", "later here")}</p>`,
  '<h2 id="setup">Setup of the introduction</h2><p>Before anything else.</p>',
].join("");
const GUIDE_TEXT = [
  '<h1 id="guide">Guide overview</h1><p>What it is.</p>',
  '<h2 id="needs">What it needs</h2><p>A computer.</p>',
  '<h2 id="setup">Setup of the guide</h2><p>Run the installer.</p>',
].join("");

interface Options {
  address?: string;
  intro?: Partial<ContentTypeRouteConfig>;
  guide?: Partial<ContentTypeRouteConfig>;
  auth?: GitPageDocsConfig["auth"];
}

async function openDocs({ address = "/?menu=en&lang=en&id=1", intro = {}, guide = {}, auth }: Options = {}): Promise<void> {
  window.history.replaceState({}, "", address);
  const pages: LoadedPage[] = [
    { id: 1, md: { routeId: 1, fullscreenEnabled: true, config: { id: 1, path: { en: INTRO }, ...intro }, markdownByLanguage: { en: INTRO_TEXT } } },
    { id: 2, md: { routeId: 2, fullscreenEnabled: true, config: { id: 2, path: { en: GUIDE }, ...guide }, markdownByLanguage: { en: GUIDE_TEXT } } },
  ];
  render(<DocsShell data={makeDocsData({
    pages,
    pathToPageMap: { [INTRO]: { pageIndex: 0, contentType: "md" }, [GUIDE]: { pageIndex: 1, contentType: "md" } },
    config: makeConfig({
      auth,
      routesMd: [{ id: 1, path: { en: INTRO }, ...intro }, { id: 2, path: { en: GUIDE }, ...guide }],
      site: makeSite({ aiChatEnabled: false, focusMode: { enabled: true } }),
      menusHeaderHtml: [],
      menusHeaderMd: [{ id: 1, en: { title: "Introduction", pathClick: INTRO } }, { id: 2, en: { title: "Guide", pathClick: GUIDE } }],
    }),
  })} />);
  await screen.findAllByRole("heading", { name: "Introduction" });
}
const press = (name: string, root: HTMLElement = document.body) => fireEvent.click(within(root).getAllByRole("link", { name })[0]);
const guideIsShown = () => screen.findByRole("heading", { name: "Guide overview" });

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal("scrollTo", vi.fn());
  vi.stubGlobal("matchMedia", (text: string) => ({ matches: false, media: text, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
  Element.prototype.scrollIntoView = vi.fn();
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe("a link to a heading of another page", () => {
  it("stops at the heading of the page it opens, not at the one of the same name of the page being left", async () => {
    await openDocs();
    press("set up");
    await guideIsShown();
    await waitFor(() => expect(window.location.hash).toBe("#setup"));
    expect(scrolledTo().map((element) => element.textContent)).toEqual(["Setup of the guide"]);
  });

  it("goes nowhere in the page being read when the other one is not for its reader", async () => {
    vi.stubGlobal("alert", vi.fn());
    vi.stubGlobal("prompt", vi.fn(() => null));
    await openDocs({
      guide: { authorization: { accessKeyId: "guide" } },
      auth: { accessKeys: { guide: "open" } },
    });
    press("set up");
    await waitFor(() => expect(window.alert).toHaveBeenCalled());
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(scrolledTo()).toEqual([]);
    expect(window.location.hash).toBe("");
  });
});

describe("a link to a heading in the reading mode", () => {
  async function openReading(): Promise<HTMLElement> {
    await openDocs();
    fireEvent.click(await screen.findByRole("button", { name: "Focus mode" }));
    return screen.getByRole("dialog", { name: "Focus mode" });
  }

  it("shows the section that has it, of the document it opens", async () => {
    const reading = await openReading();
    press("set up", reading);
    const heading = await within(reading).findByRole("heading", { name: "Setup of the guide" });
    await waitFor(() => expect(scrolledTo()).toContain(heading));
  });

  it("shows the section that has it, of the document being read", async () => {
    const reading = await openReading();
    expect(within(reading).queryByRole("heading", { name: "Setup of the introduction" })).toBeNull();
    press("later here", reading);
    const heading = await within(reading).findByRole("heading", { name: "Setup of the introduction" });
    await waitFor(() => expect(scrolledTo()).toContain(heading));
  });

  it("starts at the first section once a page is opened by its name", async () => {
    const reading = await openReading();
    press("set up", reading);
    await within(reading).findByRole("heading", { name: "Setup of the guide" });
    window.history.back();
    expect(await within(reading).findByRole("heading", { name: "Introduction" })).toBeTruthy();
    expect(within(reading).queryByRole("heading", { name: "Setup of the introduction" })).toBeNull();
  });
});

describe("a step back after a link", () => {
  it("shows the page being left, also when its address did not name it", async () => {
    await openDocs({ address: "/?theme=aurora-light" });
    press("guide");
    await guideIsShown();
    window.history.back();
    expect(await screen.findByRole("heading", { name: "Introduction" })).toBeTruthy();
    expect(query("theme")).toBe("aurora-light");
  });

  it("keeps the address of the page being left as its reader opened it", async () => {
    await openDocs({ address: "/?menu=en&lang=en&id=1&theme=aurora-light" });
    press("guide");
    await guideIsShown();
    window.history.back();
    await screen.findByRole("heading", { name: "Introduction" });
    expect(window.location.search).toBe("?menu=en&lang=en&id=1&theme=aurora-light");
  });
});

describe("a link of a content that takes the whole screen", () => {
  it("shows its page in the documentation, and the content again a step back", async () => {
    await openDocs();
    fireEvent.click(screen.getByRole("button", { name: /full ?screen|expand/i }));
    const whole = await screen.findByRole("dialog");
    expect(query("mdfull")).toBe("en");
    press("guide", whole);

    await waitFor(() => expect(query("id")).toBe("2"));
    await guideIsShown();
    expect(screen.queryByRole("dialog")).toBeNull();
    expect([query("mdfull"), query("file")]).toEqual([null, null]);

    window.history.back();
    const again = await screen.findByRole("dialog");
    expect(within(again).getByRole("heading", { name: "Introduction" })).toBeTruthy();
  });

  it("shows its page in the documentation when an address opened the content", async () => {
    await openDocs({ address: `/?mdfull=en&file=${encodeURIComponent(INTRO)}` });
    const whole = await screen.findByRole("dialog");
    press("guide", whole);

    await guideIsShown();
    await waitFor(() => expect(query("id")).toBe("2"));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect([query("mdfull"), query("file")]).toEqual([null, null]);
  });
});

describe("the address of a link", () => {
  it("says what the one being read says, for who opens it in another tab", async () => {
    await openDocs({ address: "/?menu=en&lang=en&id=1&version=0.0.2&containerMode=modern&mdfull=&only=" });
    const guide = screen.getAllByRole("link", { name: "set up" })[0];
    fireEvent.pointerDown(guide);
    const address = new URL((guide as HTMLAnchorElement).href);
    const said = Object.fromEntries(address.searchParams);
    expect(said).toMatchObject({ menu: "en", lang: "en", id: "2", version: "0.0.2", containerMode: "modern" });
    expect(Object.keys(said)).not.toContain("mdfull");
    expect(Object.keys(said)).not.toContain("only");
    expect(address.hash).toBe("#setup");
    press("set up");
    await guideIsShown();
  });

  it("is completed for who reaches it with the keyboard too", async () => {
    await openDocs({ address: "/?menu=en&lang=en&id=1&version=0.0.2" });
    const guide = screen.getAllByRole("link", { name: "guide" })[0];
    guide.focus();
    expect(new URL((guide as HTMLAnchorElement).href).searchParams.get("version")).toBe("0.0.2");
  });

  it("is followed in place from a content shown on its own", async () => {
    await openDocs({ address: "/?menu=en&lang=en&id=1&only=md" });
    expect(screen.getByTestId("standalone-view")).toBeTruthy();
    expect(press("guide")).toBe(false);
    await guideIsShown();
    await waitFor(() => expect(query("id")).toBe("2"));
    expect(screen.queryByTestId("standalone-view")).toBeNull();
    expect(query("only")).toBeNull();
  });
});

describe("what a page leaves open", () => {
  it("is not open in the next one", async () => {
    const buttons = { items: [{ label: { en: "Look at it" }, url: "https://example.com/a", open: "inPage" as const }] };
    await openDocs({ intro: { buttons }, guide: { buttons } });
    fireEvent.click(screen.getByRole("button", { name: "Look at it" }));
    expect(screen.getByRole("region", { name: "Look at it" })).toBeTruthy();
    press("guide");
    await guideIsShown();
    expect(screen.getByRole("button", { name: "Look at it" }).getAttribute("aria-expanded")).toBe("false");
  });
});
