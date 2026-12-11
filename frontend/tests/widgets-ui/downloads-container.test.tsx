// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { ContentTypeRouteConfig, DownloadItem, DownloadsDocument } from "@/entities/docs";
import { DownloadsContainer } from "@/widgets/docs-shell/ui/content-type-containers/downloads-container";

const BUTTON = { iconVisible: true, width: "full" } as const;

function item(fileName: string, extras: Partial<DownloadItem> = {}): DownloadItem {
  return { url: `https://files.example.com/${fileName}`, fileName, button: BUTTON, ...extras };
}

const DOCUMENT: DownloadsDocument = {
  title: "Files",
  description: "Everything to start",
  columns: 2,
  pageSize: 4,
  items: [
    item("notes.txt", { title: "Notes", description: "A short text", size: "1 KB" }),
    item("kit.zip", { title: "Kit", button: { label: "Get the kit", iconVisible: false, width: "auto", css: "color: red;", darkCss: "color: white;", lightCss: "color: black;" } }),
    item("logo.png"),
    item("manual.rar", { title: "Manual" }),
  ],
  issues: [],
};

const ROUTE: ContentTypeRouteConfig = { id: 90, titleIsVisible: true, descriptionIsVisible: true };
const FRAME = { language: "en", fullscreenExpandLabel: "Fullscreen", fullscreenCloseLabel: "Close" } as const;

interface DownloadCall { url: string; fileName: string; finish: (saved: boolean) => void }
let calls: DownloadCall[];
let opened: unknown[][];

const downloader = (url: string, fileName: string) => new Promise<boolean>((finish) => { calls.push({ url, fileName, finish }); });

function show(document: DownloadsDocument = DOCUMENT, props: Partial<Parameters<typeof DownloadsContainer>[0]> = {}) {
  return render(<DownloadsContainer {...FRAME} document={document} config={ROUTE} downloader={downloader} {...props} />);
}

const cards = () => screen.getAllByTestId("download-item");
const buttonOf = (index: number) => within(cards()[index]).getByTestId("download-button") as HTMLButtonElement;
const statusOf = (index: number) => within(cards()[index]).getByTestId("download-status").textContent;
const finish = async (saved: boolean) => act(async () => { calls.at(-1)?.finish(saved); });

/** Answers the media query of narrow screens; the page reads it once it is on screen. */
function stubScreen(narrow: boolean) {
  vi.stubGlobal("matchMedia", () => ({ matches: narrow, addEventListener: () => undefined, removeEventListener: () => undefined }));
}

const pageStatus = () => screen.getByTestId("downloads-page-status").textContent;
const fileNames = () => cards().map((card) => within(card).getByTestId("download-file-name").textContent);
const eightFiles: DownloadsDocument = { ...DOCUMENT, items: Array.from({ length: 8 }, (_, index) => item(`file-${index + 1}.txt`)) };

beforeEach(() => {
  calls = [];
  opened = [];
  stubScreen(false);
  vi.stubGlobal("open", (...args: unknown[]) => { opened.push(args); return null; });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("shows the title, the description and one card for each file, with its name and size", () => {
  show();

  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Files");
  expect(screen.getByText("Everything to start")).toBeTruthy();
  expect(cards()).toHaveLength(4);
  expect(within(cards()[0]).getByRole("heading", { level: 3 }).textContent).toBe("Notes");
  expect(within(cards()[0]).getByText("A short text")).toBeTruthy();
  expect(cards().map((card) => within(card).getByTestId("download-file-name").textContent)).toEqual(["notes.txt", "kit.zip", "logo.png", "manual.rar"]);
  expect(within(cards()[0]).getByTestId("download-size").textContent).toBe("1 KB");
  expect(within(cards()[1]).queryByTestId("download-size")).toBeNull();
  expect(within(cards()[2]).queryByRole("heading")).toBeNull();
});

it("prefers the title and the description of the route, and hides what the route hides", () => {
  show(DOCUMENT, { config: { ...ROUTE, title: { en: "Route title", pt: "Título" }, descriptionIsVisible: false } });

  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Route title");
  expect(screen.queryByText("Everything to start")).toBeNull();
});

it("gives each button its own label, icon, width and style", () => {
  show();

  expect(buttonOf(0).textContent).toBe("Download");
  expect(buttonOf(0).dataset.width).toBe("full");
  expect(buttonOf(0).querySelector("svg")).not.toBeNull();
  expect(buttonOf(1).textContent).toBe("Get the kit");
  expect(buttonOf(1).dataset.width).toBe("auto");
  expect(buttonOf(1).querySelector("svg")).toBeNull();
  expect(buttonOf(1).style.color).toBe("black");
});

it("styles a button for the dark mode, and with the common style when the mode has none", () => {
  const common = item("a.txt", { button: { ...BUTTON, css: "color: red;" } });
  show({ ...DOCUMENT, items: [DOCUMENT.items[1], common] }, { isDarkMode: true });

  expect(buttonOf(0).style.color).toBe("white");
  expect(buttonOf(1).style.color).toBe("red");
});

it("uses the text of the language menu on the button", () => {
  show(DOCUMENT, { language: "pt", langmenu: { pt: { downloadsDownload: "Baixar" } } as never });

  expect(buttonOf(0).textContent).toBe("Baixar");
  expect(buttonOf(1).textContent).toBe("Get the kit");
});

it("downloads the file of the button that was pressed, and only that button waits", async () => {
  show();

  fireEvent.click(buttonOf(1));

  expect(calls).toHaveLength(1);
  expect(calls[0]).toMatchObject({ url: "https://files.example.com/kit.zip", fileName: "kit.zip" });
  expect(buttonOf(1).disabled).toBe(true);
  expect(buttonOf(1).textContent).toBe("Downloading...");
  expect(buttonOf(0).disabled).toBe(false);

  await finish(true);

  expect(buttonOf(1).disabled).toBe(false);
  expect(buttonOf(1).textContent).toBe("Get the kit");
  expect(statusOf(1)).toBe("");
  expect(opened).toEqual([]);
});

it("opens the file in a new tab and says so when it cannot be downloaded in the page", async () => {
  show();

  fireEvent.click(buttonOf(3));
  await finish(false);

  expect(opened).toEqual([["https://files.example.com/manual.rar", "_blank", "noopener,noreferrer"]]);
  expect(statusOf(3)).toBe("The file could not be downloaded here. It was opened in a new tab instead.");
  expect(statusOf(0)).toBe("");
  expect(buttonOf(3).disabled).toBe(false);
});

it("lays the cards out in the columns the configuration asks for, never more than the files", () => {
  const { rerender } = show({ ...DOCUMENT, columns: 3 });
  const columns = () => (screen.getByRole("list") as HTMLElement).style.getPropertyValue("--downloads-columns");

  expect(columns()).toBe("3");

  rerender(<DownloadsContainer {...FRAME} document={{ ...DOCUMENT, columns: 4, items: DOCUMENT.items.slice(0, 1) }} config={ROUTE} downloader={downloader} />);
  expect(columns()).toBe("1");
});

it("tells the problems of the configuration and still shows the files that are valid", () => {
  show({ ...DOCUMENT, issues: ['downloads.json: "items[4]" must be an object'] });

  expect(within(screen.getByRole("alert")).getByText('downloads.json: "items[4]" must be an object')).toBeTruthy();
  expect(cards()).toHaveLength(4);
});

it("says there is nothing to download when there are no files or no document", () => {
  const { unmount } = show({ columns: 2, pageSize: 4, items: [], issues: [] });
  expect(screen.getByText("There are no files to download.")).toBeTruthy();
  expect(screen.queryByRole("list")).toBeNull();
  unmount();

  render(<DownloadsContainer {...FRAME} document={undefined} config={ROUTE} />);
  expect(screen.getByText("There are no files to download.")).toBeTruthy();
});

it("shows every file at once on a wide screen, without page controls", () => {
  show(eightFiles);

  expect(cards()).toHaveLength(8);
  expect(screen.queryByTestId("downloads-pages")).toBeNull();
});

it("shows four files to a page on a narrow screen and moves between the pages", () => {
  stubScreen(true);
  show(eightFiles);

  expect(fileNames()).toEqual(["file-1.txt", "file-2.txt", "file-3.txt", "file-4.txt"]);
  expect(pageStatus()).toBe("Page 1 / 2");
  expect((screen.getByTestId("downloads-previous-page") as HTMLButtonElement).disabled).toBe(true);

  fireEvent.click(screen.getByTestId("downloads-next-page"));

  expect(fileNames()).toEqual(["file-5.txt", "file-6.txt", "file-7.txt", "file-8.txt"]);
  expect(pageStatus()).toBe("Page 2 / 2");
  expect((screen.getByTestId("downloads-next-page") as HTMLButtonElement).disabled).toBe(true);

  fireEvent.click(screen.getByTestId("downloads-previous-page"));
  expect(pageStatus()).toBe("Page 1 / 2");
});

it("keeps four files on one page on a narrow screen, without page controls", () => {
  stubScreen(true);
  show();

  expect(cards()).toHaveLength(4);
  expect(screen.queryByTestId("downloads-pages")).toBeNull();
});

it("uses the page size of the configuration, with a last page that is not full", () => {
  stubScreen(true);
  show({ ...eightFiles, pageSize: 3 });

  expect(cards()).toHaveLength(3);
  expect(pageStatus()).toBe("Page 1 / 3");
  fireEvent.click(screen.getByTestId("downloads-next-page"));
  fireEvent.click(screen.getByTestId("downloads-next-page"));
  expect(fileNames()).toEqual(["file-7.txt", "file-8.txt"]);
});

it("goes back to a page that exists when the list gets shorter", () => {
  stubScreen(true);
  const { rerender } = show(eightFiles);
  fireEvent.click(screen.getByTestId("downloads-next-page"));

  rerender(<DownloadsContainer {...FRAME} document={DOCUMENT} config={ROUTE} downloader={downloader} />);

  expect(cards()).toHaveLength(4);
  expect(screen.queryByTestId("downloads-pages")).toBeNull();
});
