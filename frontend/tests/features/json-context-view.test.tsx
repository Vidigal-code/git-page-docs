// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { resolveJsonContextLabels } from "@/features/json-context";
import { JsonContextView } from "@/features/json-context/view";

const ADDRESS = "/gitpagedocs/docs/versions/1.0.0/pt/jsoncontext/contextjsondocs.json";
const FILE = "contextjsondocs.json";
const stored = { format: "gitpagedocs-json-context", formatVersion: 1, language: "pt", version: "1.0.0", menus: [{ id: 1, title: "Guia" }], pages: [{ id: 1, text: "# Guia\n\nLeia <b>tudo</b>." }, { id: 2 }] };
const TEXT = JSON.stringify(stored, null, 2);
const labels = resolveJsonContextLabels({}, "en");

const writeText = vi.fn(async () => undefined);
const createObjectURL = vi.fn(() => "blob:https://docs.example.com/context");

function answering(body: string, status = 200): typeof fetch {
  return vi.fn(async () => new Response(body, { status }));
}

/** Shows the view of a file; `place` says where the file is, and an empty one that it has no place. */
function show(fetchFile: typeof fetch, place: { address?: string } = { address: ADDRESS }, view: "file" | "page" = "page") {
  return render(<JsonContextView address={place.address} fileName={FILE} backHref="/?menu=pt&id=100" labels={labels} view={view} fetchFile={fetchFile} />);
}

const showFile = (fetchFile: typeof fetch) => show(fetchFile, { address: ADDRESS }, "file");

beforeEach(() => {
  vi.stubGlobal("navigator", { clipboard: { writeText } });
  vi.stubGlobal("URL", class extends URL {
    static createObjectURL = createObjectURL;
    static revokeObjectURL = vi.fn();
  });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe("the JSON context shown as the file itself", () => {
  it("is the text of the file and nothing else, as a browser shows a JSON file", async () => {
    showFile(answering(TEXT));

    const page = await screen.findByRole("main");
    await waitFor(() => expect(page.getAttribute("data-status")).toBe("ready"));
    // Whoever selects the whole page and copies it takes the file, whole and as it is stored.
    expect(page.textContent).toBe(TEXT);
    expect(JSON.parse(page.textContent ?? "")).toEqual(stored);
    expect(page.getAttribute("data-view")).toBe("file");
    expect(screen.queryByRole("heading")).toBeNull();
    expect(screen.queryAllByRole("button")).toHaveLength(0);
    expect(screen.queryAllByRole("link")).toHaveLength(0);
  });

  it("is named for who cannot see it: what it is and the file it shows", async () => {
    showFile(answering(TEXT));

    expect((await screen.findByRole("main")).getAttribute("aria-label")).toBe(`${labels.title}: ${FILE}`);
  });

  it("says it is loading until the file arrives", async () => {
    showFile(answering(TEXT));

    expect(screen.getByRole("status").textContent).toBe(labels.loading);
    await waitFor(() => expect(screen.queryByRole("status")).toBeNull());
  });

  it("tells that the documentation has no such file, and how to write it", async () => {
    showFile(answering("Not found", 404));

    const notice = await screen.findByRole("alert");
    expect(notice.textContent).toContain(labels.missing);
    expect(notice.textContent).toContain("gitpagedocs context");
    expect(screen.queryByTestId("json-context-text")).toBeNull();
  });

  it("tells that the file could not be loaded when the site fails", async () => {
    showFile(answering("Server error", 500));

    expect((await screen.findByRole("alert")).textContent).toContain(labels.failed);
  });
});

describe("the JSON context shown in a page of the site", () => {
  it("says it is loading, then shows the whole file as it is stored", async () => {
    show(answering(TEXT));

    expect(screen.getByRole("status").textContent).toBe(labels.loading);
    await waitFor(() => expect(screen.getByTestId("json-context-text").textContent).toBe(TEXT));
    expect(screen.getByRole("main").getAttribute("data-view")).toBe("page");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("JSON context");
    expect(screen.getByTestId("json-context-summary").textContent).toContain("contextjsondocs.json");
    expect(screen.getByTestId("json-context-summary").textContent).toContain("pt");
    expect(screen.getByTestId("json-context-summary").textContent).toContain("1.0.0");
    expect(screen.getByTestId("json-context-summary").textContent).toContain("2 pages");
  });

  it("copies the whole file and says so", async () => {
    show(answering(TEXT));
    const copy = await screen.findByRole("button", { name: labels.copy });

    fireEvent.click(copy);

    await waitFor(() => expect(screen.getByRole("button", { name: labels.copied })).toBeTruthy());
    expect(writeText).toHaveBeenCalledWith(TEXT);
  });

  it("says when the browser does not let it copy", async () => {
    writeText.mockRejectedValueOnce(new Error("denied"));
    show(answering(TEXT));

    fireEvent.click(await screen.findByRole("button", { name: labels.copy }));

    await waitFor(() => expect(screen.getByRole("button", { name: labels.copyError })).toBeTruthy());
  });

  it("saves the file under its own name", async () => {
    const saved: { name: string; href: string }[] = [];
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) {
      saved.push({ name: this.download, href: this.href });
    });
    show(answering(TEXT));

    fireEvent.click(await screen.findByRole("button", { name: labels.download }));

    expect(saved).toEqual([{ name: "contextjsondocs.json", href: "blob:https://docs.example.com/context" }]);
    const [blob] = createObjectURL.mock.calls[0] as unknown as [Blob];
    expect(blob.type).toBe("application/json;charset=utf-8");
    expect(blob.size).toBe(new TextEncoder().encode(TEXT).length);
  });

  it("links to the file itself and back to the documentation", async () => {
    show(answering(TEXT));

    const open = await screen.findByRole("link", { name: labels.openFile });
    expect(open.getAttribute("href")).toBe(ADDRESS);
    expect(open.getAttribute("target")).toBe("_blank");
    expect(open.getAttribute("rel")).toBe("noopener noreferrer");
    expect(screen.getByRole("link", { name: labels.back }).getAttribute("href")).toBe("/?menu=pt&id=100");
  });

  it("tells that the documentation has no such file, and how to write it", async () => {
    show(answering("Not found", 404));

    const notice = await screen.findByRole("alert");
    expect(notice.textContent).toContain(labels.missing);
    expect(notice.textContent).toContain("gitpagedocs context");
    expect(screen.queryByRole("button", { name: labels.copy })).toBeNull();
    expect(screen.getByRole("link", { name: labels.back })).toBeTruthy();
  });

  it("tells the same without asking the site, for a language that has no folder", async () => {
    const fetchFile = answering(TEXT);
    show(fetchFile, {});

    expect((await screen.findByRole("alert")).textContent).toContain(labels.missing);
    expect(fetchFile).not.toHaveBeenCalled();
  });

  it("tells that the file could not be loaded when the site fails", async () => {
    show(answering("Server error", 500));

    expect((await screen.findByRole("alert")).textContent).toContain(labels.failed);
  });

  it("asks for the file once, and gives up when the reader leaves", async () => {
    const fetchFile = answering(TEXT);
    const { unmount } = show(fetchFile);
    await screen.findByTestId("json-context-text");

    unmount();

    expect(fetchFile).toHaveBeenCalledTimes(1);
    const [, options] = (fetchFile as unknown as { mock: { calls: [string, { signal: AbortSignal }][] } }).mock.calls[0];
    expect(options.signal.aborted).toBe(true);
  });
});
