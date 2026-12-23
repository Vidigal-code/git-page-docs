// @vitest-environment jsdom
import type { ReactNode } from "react";
import { cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { SourceOrigin } from "@/entities/docs";
import { ShellHostProvider, type HostedSourceEdit, type ShellHost } from "@/widgets/docs-shell";
import { useKeptSource, useSourceKeeper } from "@/widgets/docs-shell/model/use-kept-source";

afterEach(cleanup);

const ORIGIN: SourceOrigin = { path: "docs/en/flow.mmd", kind: "file" };
const hostedBy = (host: ShellHost) => ({ wrapper: ({ children }: { children: ReactNode }) => <ShellHostProvider value={host}>{children}</ShellHostProvider> });

describe("what keeps the text of a container that is edited where it is drawn", () => {
  it("is the page that hosts the documentation, told which container the text is of and where it is kept", () => {
    const onSourceEdit = vi.fn<(edit: HostedSourceEdit) => void>();
    const { result } = renderHook(() => useSourceKeeper("mmd", 70, ORIGIN), hostedBy({ onSourceEdit }));

    result.current?.("flowchart LR");

    expect(onSourceEdit).toHaveBeenCalledWith({ type: "mmd", routeId: 70, origin: ORIGIN, source: "flowchart LR" });
  });

  it.each([
    ["a site, which has no host", () => renderHook(() => useSourceKeeper("mmd", 70, ORIGIN))],
    ["a host that keeps no text", () => renderHook(() => useSourceKeeper("mmd", 70, ORIGIN), hostedBy({}))],
    ["a text with nowhere to be written back to", () => renderHook(() => useSourceKeeper("mmd", 70, undefined), hostedBy({ onSourceEdit: vi.fn() }))],
    ["a container with no route of its own", () => renderHook(() => useSourceKeeper("mmd", undefined, ORIGIN), hostedBy({ onSourceEdit: vi.fn() }))],
  ])("is nothing for %s", (_, open) => {
    expect(open().result.current).toBeUndefined();
  });
});

describe("a text edited where its container is drawn", () => {
  const edited = (source: string, isEditing: boolean, keep = vi.fn<(source: string) => void>()) => ({ original: "first", source, isEditing, keep });

  it("is handed over when its editor closes, once", () => {
    const keep = vi.fn<(source: string) => void>();
    const { rerender } = renderHook(props => useKeptSource(props), { initialProps: edited("first", false, keep) });

    rerender(edited("first", true, keep));
    rerender(edited("second", true, keep));
    expect(keep).not.toHaveBeenCalled();
    rerender(edited("second", false, keep));
    expect(keep).toHaveBeenCalledTimes(1);
    expect(keep).toHaveBeenLastCalledWith("second");

    // Opened and closed again with nothing written, it is not handed again.
    rerender(edited("second", true, keep));
    rerender(edited("second", false, keep));
    expect(keep).toHaveBeenCalledTimes(1);
  });

  it("is handed over when its container leaves the page with the editor open", () => {
    const keep = vi.fn<(source: string) => void>();
    const { rerender, unmount } = renderHook(props => useKeptSource(props), { initialProps: edited("first", true, keep) });

    rerender(edited("written", true, keep));
    unmount();

    expect(keep).toHaveBeenCalledTimes(1);
    expect(keep).toHaveBeenLastCalledWith("written");
  });

  it("is not handed over while it is as the documentation has it", () => {
    const keep = vi.fn<(source: string) => void>();
    const { rerender, unmount } = renderHook(props => useKeptSource(props), { initialProps: edited("first", true, keep) });

    rerender(edited("changed", true, keep));
    rerender(edited("first", true, keep));
    rerender(edited("first", false, keep));
    unmount();

    expect(keep).not.toHaveBeenCalled();
  });

  it("is handed to nothing where nothing keeps it", () => {
    const { rerender, unmount } = renderHook(props => useKeptSource(props), { initialProps: { original: "first", source: "first", isEditing: true } });

    rerender({ original: "first", source: "second", isEditing: false });
    expect(() => unmount()).not.toThrow();
  });
});
