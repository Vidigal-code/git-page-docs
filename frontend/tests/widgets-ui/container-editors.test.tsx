// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { CodeDocument, MermaidDocument } from "@/entities/docs";
import { ShellHostProvider, type HostedSourceEdit } from "@/widgets/docs-shell";
import { CodeContainer } from "@/widgets/docs-shell/ui/content-type-containers/code-container";
import { MmdContainer } from "@/widgets/docs-shell/ui/content-type-containers/mmd-container";

// Nothing is drawn: what is looked at is the text.
vi.mock("@/shared/lib/mermaid/render-mermaid", async (original) => ({
  ...(await original<typeof import("@/shared/lib/mermaid/render-mermaid")>()),
  renderMermaid: () => Promise.resolve(null),
}));

const FRAME = { language: "en", fullscreenExpandLabel: "Fullscreen", fullscreenCloseLabel: "Close" } as const;
const onSourceEdit = vi.fn<(edit: HostedSourceEdit) => void>();

const program = (source: string): CodeDocument => ({
  language: "python", source, fileName: "sum.py", input: "", output: "", breakpoints: [], steps: [], issues: [],
  playback: { stepDurationMs: 1000, speeds: [1], defaultSpeed: 1 }, origin: { path: "docs/en/sum.py", kind: "file" },
});
const diagram = (source: string): MermaidDocument => ({ source, fileName: "flow.mmd", scenarios: [], details: [], issues: [], origin: { path: "docs/en/flow.mmd", kind: "file" } }) as unknown as MermaidDocument;

/** What edits its text where it is drawn: how it is drawn with a text, how its editor is opened and what holds its text. */
const CONTAINERS = [
  {
    name: "program",
    draw: (source: string, id: number) => <CodeContainer {...FRAME} document={program(source)} config={{ id }} runnerFactory={() => undefined} />,
    edit: () => screen.getByTestId("code-edit"),
    text: () => screen.queryByTestId<HTMLTextAreaElement>("code-source"),
    texts: ["print(1)", "print(2)"],
  },
  {
    name: "diagram",
    draw: (source: string, id: number) => <MmdContainer {...FRAME} document={diagram(source)} config={{ id }} />,
    edit: () => screen.getByTestId("mmd-edit"),
    text: () => screen.queryByTestId("mmd-editor")?.querySelector("textarea") ?? null,
    texts: ["sequenceDiagram\n  A->>B: hi", "sequenceDiagram\n  A->>B: hello"],
  },
] as const;

beforeEach(() => {
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener: () => undefined, removeEventListener: () => undefined }));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe.each(CONTAINERS)("the editor of a $name", ({ draw, edit, text, texts: [first, second] }) => {
  const hosted = (source: string, id = 7) => <ShellHostProvider value={{ onSourceEdit }}>{draw(source, id)}</ShellHostProvider>;

  it("stays open on what the documentation says when that becomes something else, as when a change is undone", () => {
    const { rerender } = render(hosted(first));
    fireEvent.click(edit());
    expect(text()?.value).toBe(first);
    rerender(hosted(second));
    expect(text()?.value).toBe(second);
    fireEvent.click(edit());
    expect(text()).toBeNull();
    expect(onSourceEdit).not.toHaveBeenCalled();
  });

  it("closes when another page takes the place of the one it was opened on", () => {
    const { rerender } = render(hosted(first));
    fireEvent.click(edit());
    rerender(hosted(second, 8));
    expect(text()).toBeNull();
  });
});
