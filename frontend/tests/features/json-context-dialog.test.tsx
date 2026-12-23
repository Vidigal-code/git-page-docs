// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { resolveJsonContextLabels } from "@/features/json-context";
import { JsonContextDialog } from "@/features/json-context/ui/json-context-dialog";

const FILE = "contextjsondocs.json";
const FILES = [
  { language: "pt", label: "Português", address: "/docs/v1/pt/jsoncontext/contextjsondocs.json" },
  { language: "es", label: "Español", address: "/docs/v1/es/jsoncontext/contextjsondocs.json" },
  { language: "en", label: "English", address: "/docs/v1/en/jsoncontext/contextjsondocs.json" },
] as const;
const labels = resolveJsonContextLabels({}, "en");
const CLOSE = "Close";

/** The JSON context of a language, as it is stored. */
const stored = (language: string): string => JSON.stringify({ format: "gitpagedocs-json-context", formatVersion: 1, language, version: "1.0.0", pages: [{ id: 1, text: `# ${language}` }, { id: 2 }] }, null, 2);

/** A site that keeps the file of each language, except the ones it is said to have none of. */
function site(without: readonly string[] = []) {
  return vi.fn<typeof fetch>(async (address) => {
    const file = FILES.find(candidate => candidate.address === String(address));
    return file && !without.includes(file.language) ? new Response(stored(file.language), { status: 200 }) : new Response("Not found", { status: 404 });
  });
}

const requested = (fetchFile: ReturnType<typeof site>): string[] => fetchFile.mock.calls.map(([address]) => String(address));
const addressOf = (language: string): string => FILES.find(file => file.language === language)?.address ?? "";
const tab = (name: string): HTMLElement => screen.getByRole("tab", { name });
const shownText = (): Promise<HTMLElement> => screen.findByTestId("json-context-dialog-text");

const writeText = vi.fn(async () => undefined);

function open(fetchFile: typeof fetch, language = "es", onClose: () => void = vi.fn()) {
  return render(<JsonContextDialog files={FILES} language={language} fileName={FILE} labels={labels} closeLabel={CLOSE} onClose={onClose} fetchFile={fetchFile} />);
}

beforeEach(() => {
  vi.stubGlobal("navigator", { clipboard: { writeText } });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe("the dialog of the JSON context", () => {
  it("is named by its title and says what the file is for", () => {
    open(site());

    const dialog = screen.getByRole("dialog", { name: labels.title });
    expect(within(dialog).getByText(labels.description)).toBeTruthy();
  });

  it("shows the file of the language being read, whole and as it is stored", async () => {
    const fetchFile = site();
    open(fetchFile, "es");

    expect((await shownText()).textContent).toBe(stored("es"));
    expect(tab("Español").getAttribute("aria-selected")).toBe("true");
    expect(requested(fetchFile)).toEqual([addressOf("es")]);
  });

  it("offers the file of every language, and reads one only when it is chosen", async () => {
    const fetchFile = site();
    open(fetchFile, "es");
    await shownText();

    expect(screen.getAllByRole("tab").map(each => each.textContent)).toEqual(["Português", "Español", "English"]);
    fireEvent.click(tab("English"));

    await waitFor(async () => expect((await shownText()).textContent).toBe(stored("en")));
    expect(tab("English").getAttribute("aria-selected")).toBe("true");
    expect(tab("Español").getAttribute("aria-selected")).toBe("false");
    expect(requested(fetchFile)).toEqual([addressOf("es"), addressOf("en")]);
  });

  it("goes from a language to the one beside it with the arrows of the keyboard", async () => {
    open(site(), "es");
    await shownText();

    fireEvent.keyDown(tab("Español"), { key: "ArrowLeft" });

    await waitFor(async () => expect((await shownText()).textContent).toBe(stored("pt")));
    expect(document.activeElement).toBe(tab("Português"));
  });

  it("leads to the file itself, which a browser opens as a JSON file", async () => {
    open(site(), "pt");
    await shownText();

    const link = screen.getByTestId("json-context-open");
    expect(link.getAttribute("href")).toBe(addressOf("pt"));
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toContain("noopener");
  });

  it("says what the file holds: its name, its language, its version, its pages and its size", async () => {
    open(site(), "pt");
    await shownText();

    const summary = screen.getByTestId("json-context-dialog-summary").textContent ?? "";
    for (const part of [FILE, "pt", `${labels.versionLabel} 1.0.0`, `2 ${labels.pagesLabel}`, "KB"]) expect(summary).toContain(part);
  });

  it("copies the file of the language that is chosen", async () => {
    open(site(), "en");
    await shownText();

    fireEvent.click(screen.getByTestId("json-context-copy"));

    await waitFor(() => expect(writeText).toHaveBeenCalledWith(stored("en")));
  });

  it("says it is loading until the file arrives", async () => {
    open(site(), "pt");

    expect(screen.getByRole("status").textContent).toBe(labels.loading);
    await shownText();
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("tells that a language has no file and how it is written, and still offers the other languages", async () => {
    open(site(["pt"]), "pt");

    const notice = await screen.findByRole("alert");
    expect(notice.textContent).toContain(labels.missing);
    expect(notice.textContent).toContain("gitpagedocs context");
    expect(screen.queryByTestId("json-context-dialog-text")).toBeNull();
    expect(screen.queryByTestId("json-context-open")).toBeNull();

    fireEvent.click(tab("English"));
    expect((await shownText()).textContent).toBe(stored("en"));
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("starts with the first language when the one being read has no file to offer", async () => {
    open(site(), "fr");

    expect((await shownText()).textContent).toBe(stored("pt"));
    expect(tab("Português").getAttribute("aria-selected")).toBe("true");
  });

  it("closes by its button and by the key that leaves a dialog, which only ask its owner to close it", () => {
    const onClose = vi.fn();
    open(site(), "pt", onClose);
    const dialog = screen.getByRole("dialog", { name: labels.title });

    fireEvent.click(within(dialog).getByRole("button", { name: CLOSE }));
    expect(onClose).toHaveBeenCalledTimes(1);

    const cancel = new Event("cancel", { cancelable: true });
    fireEvent(dialog, cancel);
    expect(onClose).toHaveBeenCalledTimes(2);
    // The dialog does not close on its own: closed by the browser while its owner still shows it, it would not open again.
    expect(cancel.defaultPrevented).toBe(true);
  });
});
