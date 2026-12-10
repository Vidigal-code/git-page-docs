// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { downloadFile } from "@/shared/lib/download-file";

interface SavedLink { href: string; download: string }
let saved: SavedLink[];
let revoked: string[];

beforeEach(() => {
  saved = [];
  revoked = [];
  vi.useFakeTimers();
  vi.stubGlobal("URL", Object.assign(URL, { createObjectURL: () => "blob:file-1", revokeObjectURL: (url: string) => { revoked.push(url); } }));
  vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function click(this: HTMLAnchorElement) {
    saved.push({ href: this.href, download: this.download });
  });
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

function answering(response: Partial<Response>) {
  return vi.fn(async () => response as Response);
}

describe("download of a file", () => {
  it("fetches the file and hands it to the browser with its name", async () => {
    const fetchFile = answering({ ok: true, blob: async () => new Blob(["hello"]) });

    expect(await downloadFile("https://files.example.com/a/notes.txt", "my notes.txt", fetchFile)).toBe(true);

    expect(fetchFile).toHaveBeenCalledWith("https://files.example.com/a/notes.txt", expect.objectContaining({ signal: expect.any(AbortSignal) }));
    expect(saved).toEqual([{ href: "blob:file-1", download: "my notes.txt" }]);
    expect(revoked).toEqual([]);
    vi.runAllTimers();
    expect(revoked).toEqual(["blob:file-1"]);
  });

  it("saves nothing when the server refuses the file", async () => {
    expect(await downloadFile("https://files.example.com/missing.zip", "missing.zip", answering({ ok: false }))).toBe(false);
    expect(saved).toEqual([]);
  });

  it("saves nothing when the file cannot be fetched from the page", async () => {
    const failing = vi.fn(async () => { throw new TypeError("Failed to fetch"); });
    expect(await downloadFile("https://other.example.com/a.rar", "a.rar", failing)).toBe(false);
    expect(saved).toEqual([]);
  });
});
