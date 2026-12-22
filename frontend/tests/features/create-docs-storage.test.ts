// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { StudioError, type Project } from "@/page-slices/create-docs/model/project";
import { useProjectHistory } from "@/page-slices/create-docs/model/use-project-history";

const ROOT = "gitpagedocs/config.json";
const VERSION = "gitpagedocs/docs/versions/0.0.1/config.json";
const OFFICIAL: Project = {
  [ROOT]: JSON.stringify({ site: { name: "Official" }, versionControl: { versions: [{ id: "0.0.1", path: VERSION }] } }),
  [VERSION]: "{}",
  "gitpagedocs/icon.png": new Uint8Array([1, 2]),
};
const EDITED: Project = { ...OFFICIAL, [VERSION]: '{ "routesMd": [] }' };

/** A copy of a documentation, as a browser keeps one: its bytes are no longer the ones it was given. */
const copyOf = (files: Project): Project => Object.fromEntries(Object.entries(files).map(([path, body]) => [path, typeof body === "string" ? body : new Uint8Array(body)]));

interface StorageBehavior {
  /** Whether the browser undoes what it was asked to write, as it does when it has no room left. */
  undoesWrites?: boolean;
}

/** What a browser keeps under a key, answering as a browser does: after the code that asked, and a writing only once it is kept. */
function browserStorage(records: Map<string, unknown>, { undoesWrites = false }: StorageBehavior = {}) {
  function answer<Result>(result: Result) {
    const request: { result: Result; error: null; onsuccess?: () => void; onupgradeneeded?: () => void } = { result, error: null };
    queueMicrotask(() => {
      request.onupgradeneeded?.();
      request.onsuccess?.();
    });
    return request;
  }
  function transaction(_name: string, mode: string) {
    const kept = new Map(records);
    const ending: { error: Error | null; oncomplete?: () => void; onabort?: () => void; objectStore: () => typeof store } = { error: null, objectStore: () => store };
    const store = {
      get: (key: string) => answer(records.get(key)),
      put: (value: Project, key: string) => {
        records.set(key, copyOf(value));
        return answer(key);
      },
      delete: (key: string) => {
        records.delete(key);
        return answer(undefined);
      },
    };
    // The requests answer first; the transaction ends after them.
    queueMicrotask(() => queueMicrotask(() => {
      if (mode === "readwrite" && undoesWrites) {
        records.clear();
        for (const [key, value] of kept) records.set(key, value);
        ending.error = new Error("QuotaExceededError");
        ending.onabort?.();
      } else {
        ending.oncomplete?.();
      }
    }));
    return ending;
  }
  const database = { createObjectStore: () => undefined, transaction, close: () => undefined };
  return { open: () => answer(database) };
}

function open(initial: Project, records?: Map<string, unknown>, behavior?: StorageBehavior) {
  if (records) vi.stubGlobal("indexedDB", browserStorage(records, behavior));
  const report = vi.fn<(reason: unknown) => void>();
  const hook = renderHook(() => useProjectHistory(initial, report));
  return { ...hook, report };
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("the documentation a browser keeps between visits", () => {
  it("opens with the official documentation and keeps nothing of it", async () => {
    const records = new Map<string, unknown>();
    const { result, report } = open(OFFICIAL, records);

    expect(result.current.isRestored).toBe(false);
    await waitFor(() => expect(result.current.isRestored).toBe(true));
    expect(result.current.files).toBe(OFFICIAL);
    expect(result.current).toMatchObject({ canUndo: false, canRedo: false });
    expect(records.size).toBe(0);
    expect(report).not.toHaveBeenCalled();
  });

  it("gives back on the next visit what was changed, and forgets it once the documentation is the official one again", async () => {
    const records = new Map<string, unknown>();
    const first = open(OFFICIAL, records);
    await waitFor(() => expect(first.result.current.isRestored).toBe(true));
    act(() => first.result.current.apply(EDITED));
    await waitFor(() => expect(records.size).toBe(1));
    first.unmount();

    const second = open(OFFICIAL, records);
    await waitFor(() => expect(second.result.current.isRestored).toBe(true));
    expect(second.result.current.files).toEqual(EDITED);
    expect(second.result.current.files).not.toBe(EDITED);

    act(() => second.result.current.apply(OFFICIAL));
    await waitFor(() => expect(records.size).toBe(0));
    expect(second.report).not.toHaveBeenCalled();
  });

  it("takes a change back and makes it again, and counts no step for a change that changes nothing", async () => {
    const { result } = open(OFFICIAL, new Map());
    await waitFor(() => expect(result.current.isRestored).toBe(true));

    act(() => result.current.apply({ ...OFFICIAL }));
    expect(result.current.canUndo).toBe(false);

    act(() => result.current.apply(EDITED));
    expect(result.current).toMatchObject({ files: EDITED, canUndo: true, canRedo: false });
    act(() => result.current.undo());
    expect(result.current).toMatchObject({ files: OFFICIAL, canUndo: false, canRedo: true });
    act(() => result.current.redo());
    expect(result.current).toMatchObject({ files: EDITED, canUndo: true, canRedo: false });
  });

  it("opens with the official documentation when what the browser kept is not a documentation", async () => {
    const { result, report } = open(OFFICIAL, new Map<string, unknown>([["current", { [ROOT]: 7 }]]));
    await waitFor(() => expect(result.current.isRestored).toBe(true));
    expect(result.current.files).toBe(OFFICIAL);
    expect(report).not.toHaveBeenCalled();
  });

  it("says that nothing can be kept in a browser that keeps nothing, and goes on working", async () => {
    const { result, report } = open(OFFICIAL);
    await waitFor(() => expect(result.current.isRestored).toBe(true));
    expect(report).toHaveBeenCalledTimes(1);
    expect(report.mock.calls[0][0]).toBeInstanceOf(StudioError);
    expect(report.mock.calls[0][0]).toMatchObject({ problem: "storage" });

    act(() => result.current.apply(EDITED));
    expect(result.current.files).toBe(EDITED);
    await waitFor(() => expect(report).toHaveBeenCalledTimes(2));
  });

  it("says that a change was not kept when the browser undoes its writing, as it does with no room left", async () => {
    const records = new Map<string, unknown>();
    const { result, report } = open(OFFICIAL, records, { undoesWrites: true });
    await waitFor(() => expect(result.current.isRestored).toBe(true));

    act(() => result.current.apply(EDITED));

    await waitFor(() => expect(report).toHaveBeenCalledTimes(1));
    expect(report.mock.calls[0][0]).toMatchObject({ problem: "storage", detail: "QuotaExceededError" });
    expect(records.size).toBe(0);
    expect(result.current.files).toBe(EDITED);
  });
});

describe("a documentation the studio cannot read", () => {
  it.each([
    ["a configuration of the version that is not JSON", { ...OFFICIAL, [VERSION]: "{ not json" }, "invalidJson"],
    ["a configuration of the version that is not an object", { ...OFFICIAL, [VERSION]: "[]" }, "invalidJson"],
    ["a main configuration that is not JSON", { ...OFFICIAL, [ROOT]: "<xml/>" }, "invalidJson"],
    ["a main configuration that names a version with no file", { ...OFFICIAL, [ROOT]: JSON.stringify({ versionControl: { versions: [{ id: "9", path: "gitpagedocs/docs/versions/9/config.json" }] } }) }, "missingVersion"],
    ["no configuration at all", { "gitpagedocs/icon.png": new Uint8Array([1]) }, "missingVersionFile"],
  ] as const)("is refused as a change: %s", async (_name, broken, problem) => {
    const records = new Map<string, unknown>();
    const { result } = open(OFFICIAL, records);
    await waitFor(() => expect(result.current.isRestored).toBe(true));

    let refusal: unknown;
    act(() => {
      try {
        result.current.apply(broken);
      } catch (reason) {
        refusal = reason;
      }
    });

    expect(refusal).toBeInstanceOf(StudioError);
    expect(refusal).toMatchObject({ problem });
    expect(result.current).toMatchObject({ files: OFFICIAL, canUndo: false });
    expect(records.size).toBe(0);
  });

  it("is not opened when it is what the browser kept: the official one is, and the studio says why", async () => {
    const records = new Map<string, unknown>([["current", { ...OFFICIAL, [VERSION]: "{ not json" }]]);
    const { result, report } = open(OFFICIAL, records);
    await waitFor(() => expect(result.current.isRestored).toBe(true));

    expect(result.current.files).toBe(OFFICIAL);
    expect(report).toHaveBeenCalledTimes(1);
    expect(report.mock.calls[0][0]).toMatchObject({ problem: "invalidJson", detail: VERSION });
    // What was kept stays until something is written over it.
    expect(records.size).toBe(1);
  });
});
