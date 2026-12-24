// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { resolveContainerActions, type CodeDocument, type ContainerActionsOptions, type MermaidDocument } from "@/entities/docs";
import { visibleParts } from "@/page-slices/create-docs/model/in-place/page-settings";
import { CodeContainer } from "@/widgets/docs-shell/ui/content-type-containers/code-container";
import { MmdContainer } from "@/widgets/docs-shell/ui/content-type-containers/mmd-container";

vi.mock("@/shared/lib/mermaid/render-mermaid", async (original) => ({
  ...(await original<typeof import("@/shared/lib/mermaid/render-mermaid")>()),
  renderMermaid: () => Promise.resolve('<svg viewBox="0 0 40 20"></svg>'),
}));

const PLAYBACK = { stepDurationMs: 1000, speeds: [1], defaultSpeed: 1 };
const PROGRAM: CodeDocument = { language: "python", source: "print(1)", fileName: "one.py", input: "", output: "1\n", breakpoints: [], playback: PLAYBACK, steps: [], issues: [] };
const DIAGRAM: MermaidDocument = { source: "flowchart LR\n  a --> b", fileName: "ab.mmd", playback: { ...PLAYBACK, autoPlay: false, loop: false }, scenarios: [], details: [], issues: [] };
const FRAME = {
  language: "en", fullscreenEnabled: true, fullscreenExpandLabel: "Fullscreen", fullscreenCloseLabel: "Close", standaloneLink: { href: "/docs?only=code", label: "Open on its own" },
} as const;

const CONTAINERS = {
  code: (actions?: ContainerActionsOptions) => <CodeContainer {...FRAME} document={PROGRAM} config={{ id: 1 }} actions={actions && resolveContainerActions(actions, undefined)} />,
  mmd: (actions?: ContainerActionsOptions) => <MmdContainer {...FRAME} document={DIAGRAM} config={{ id: 1 }} actions={actions && resolveContainerActions(actions, undefined)} />,
} as const;
const TYPES = ["code", "mmd"] as const;

const drawnActions = (): string[] => [...document.querySelectorAll<HTMLElement>('[data-part="actions"]')].map(action => action.dataset.name ?? "");
const action = (name: string): HTMLElement | null => document.querySelector<HTMLElement>(`[data-part="actions"][data-name="${name}"]`);

beforeEach(() => {
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener: () => undefined, removeEventListener: () => undefined }));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe.each(TYPES)("the bar of a container of type %s", (type) => {
  it("offers what every container does, beside what is only its own", () => {
    render(CONTAINERS[type]());
    expect(drawnActions()).toEqual(["copy", "download", "openAlone", "fullscreen"]);
  });

  it("leaves out what the site turns off", () => {
    render(CONTAINERS[type]({ controls: { copy: false, openAlone: false } }));
    expect(drawnActions()).toEqual(["download", "fullscreen"]);
  });

  it("draws them with the icons the site chose, and all of its icons in their size", async () => {
    render(CONTAINERS[type]({ icons: { download: "FiClipboard" }, iconSize: "26px" }));
    expect(action("download")?.querySelector("span")?.style.fontSize).toBe("26px");
    expect(action("copy")?.closest<HTMLElement>("[style*='--action-icon-size']")?.style.getPropertyValue("--action-icon-size")).toBe("26px");
    const shape = (): string | undefined => action("download")?.querySelector("svg")?.innerHTML;
    const before = shape();
    await waitFor(() => expect(shape()).not.toBe(before), { timeout: 15000 });
  });

  it("is turned on and off in the studio, one by one", () => {
    expect(visibleParts({ container: { type, id: 1 } }).filter(({ part }) => part === "actions").map(({ name }) => name)).toEqual(["copy", "download", "openAlone", "fullscreen"]);
  });
});

describe("the size of the icons of a bar", () => {
  it("is said to the page only when it is not the one every site starts with", () => {
    render(CONTAINERS.code());
    expect(document.querySelector("[style*='--action-icon-size']")).toBeNull();
    expect(screen.getByTestId("code-toolbar")).not.toBeNull();
  });
});
