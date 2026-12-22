// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { PdfPages } from "@/features/pdf-pages";

const reader = vi.hoisted(() => ({ openPdf: vi.fn() }));
vi.mock("@/features/pdf-pages/lib/open-pdf", () => reader);

const LABELS = { pages: "Páginas", loading: "Loading", unavailable: "Unavailable" };
const BLOB = new Blob(["%PDF-"]);
/** What each page that is watched does when it comes near the screen or leaves it. */
let watchers: ((isIntersecting: boolean) => void)[];
const showPages = (isIntersecting: boolean): void => watchers.forEach((notify) => notify(isIntersecting));

function pageOf(pageNumber: number) {
  const drawing = { promise: Promise.resolve(), cancel: vi.fn() };
  return {
    pageNumber,
    getViewport: ({ scale }: { scale: number }) => ({ width: 600 * scale, height: 800 * scale }),
    render: vi.fn(() => drawing),
    getTextContent: async () => ({ items: [{ str: `Text of page ${pageNumber}` }, { type: "marker" }] }),
    drawing,
  };
}

function serve(pages: ReturnType<typeof pageOf>[]) {
  const task = {
    promise: Promise.resolve({ numPages: pages.length, getPage: async (number: number) => pages[number - 1] }),
    destroy: vi.fn(async () => {}),
  };
  reader.openPdf.mockResolvedValue(task);
  return task;
}

beforeEach(() => {
  watchers = [];
  vi.stubGlobal("devicePixelRatio", 3);
  vi.stubGlobal("ResizeObserver", class {
    constructor(private readonly notify: (entries: unknown[]) => void) {}
    observe() { this.notify([{ contentRect: { width: 300 } }]); }
    disconnect() {}
  });
  vi.stubGlobal("IntersectionObserver", class {
    constructor(notify: (entries: unknown[]) => void) { watchers.push((isIntersecting) => notify([{ isIntersecting }])); }
    observe() {}
    disconnect() {}
  });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  reader.openPdf.mockReset();
});

it("draws the pages near the screen at the width of the container, with a name and a text for screen readers", async () => {
  const pages = [pageOf(1), pageOf(2)];
  serve(pages);
  const { container } = render(<PdfPages blob={BLOB} title="Guide" labels={LABELS} />);
  // While the document is read nothing is written on the page: its place says it is loading to assistive technology.
  const loading = screen.getByRole("status", { name: "Loading" });
  expect(loading.getAttribute("aria-busy")).toBe("true");
  expect(loading.textContent).toBe("");
  await screen.findByRole("region", { name: "Guide" });
  expect(screen.queryByRole("status")).toBeNull();
  expect(container.querySelector("canvas")).toBeNull();
  // A page starts to be watched in an effect, which can run a moment after the page is in the document.
  await vi.waitFor(() => expect(watchers).toHaveLength(pages.length));

  act(() => showPages(true));
  const first = screen.getByRole("listitem", { name: "Páginas 1 / 2" }).querySelector("canvas");
  expect([first?.width, first?.height]).toEqual([600, 800]);
  expect(await screen.findByText("Text of page 2")).toBeTruthy();

  act(() => showPages(false));
  expect(container.querySelector("canvas")).toBeNull();
  expect(pages[0].drawing.cancel).toHaveBeenCalled();
});

it("says that a broken file cannot be shown", async () => {
  reader.openPdf.mockRejectedValue(new Error("broken"));
  render(<PdfPages blob={BLOB} title="Guide" labels={LABELS} />);
  expect(await screen.findByText("Unavailable")).toBeTruthy();
});

it("releases the file when the reader leaves, also while it was still opening", async () => {
  const task = serve([pageOf(1)]);
  const opened = render(<PdfPages blob={BLOB} title="Guide" labels={LABELS} />);
  await screen.findByRole("region", { name: "Guide" });
  opened.unmount();
  expect(task.destroy).toHaveBeenCalledTimes(1);
  render(<PdfPages blob={BLOB} title="Guide" labels={LABELS} />).unmount();
  await vi.waitFor(() => expect(task.destroy).toHaveBeenCalledTimes(2));
});
