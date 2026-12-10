// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { enhanceMarkdownDiagrams } from "@/shared/lib/markdown-diagrams";
import { DEFAULT_DIAGRAM_CONTROL_LABELS } from "@/shared/lib/mermaid/diagram-controls";

const renderMermaid = vi.hoisted(() => vi.fn());

vi.mock("@/shared/lib/mermaid/render-mermaid", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/shared/lib/mermaid/render-mermaid")>()),
  renderMermaid,
}));

const SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><title>Flow</title></svg>';

function documentWith(...fences: [language: string, source: string][]): HTMLElement {
  const root = document.createElement("div");
  for (const [language, source] of fences) {
    const pre = document.createElement("pre");
    const code = document.createElement("code");
    code.className = `language-${language}`;
    code.textContent = source;
    pre.append(code);
    root.append(pre);
  }
  document.body.append(root);
  return root;
}

async function settle(): Promise<void> {
  await vi.waitFor(() => expect(renderMermaid.mock.results.length).toBeGreaterThan(0));
  await Promise.all(renderMermaid.mock.results.map((result) => result.value as Promise<unknown>));
  await Promise.resolve();
}

afterEach(() => {
  document.body.replaceChildren();
  vi.clearAllMocks();
});

describe("enhanceMarkdownDiagrams", () => {
  it.each(["mermaid", "mmd"])("draws a %s fence and keeps its source under the diagram", async (language) => {
    renderMermaid.mockResolvedValue(SVG);
    const root = documentWith([language, "flowchart LR\n  A --> B\n"]);

    enhanceMarkdownDiagrams(root, "dark");
    await settle();

    expect(root.querySelector("[data-markdown-diagram-image] svg title")?.textContent).toBe("Flow");
    expect(root.querySelector(`[data-markdown-diagram] details code.language-${language}`)?.textContent).toBe("flowchart LR\n  A --> B\n");
  });

  it("leaves other code fences alone", () => {
    const root = documentWith(["json", "{}"], ["ts", "const a = 1;"]);

    enhanceMarkdownDiagrams(root, "light");

    expect(renderMermaid).not.toHaveBeenCalled();
    expect(root.querySelector("[data-markdown-diagram]")).toBeNull();
  });

  it("uses the colors of the layout around the document", async () => {
    renderMermaid.mockResolvedValue(SVG);
    const root = documentWith(["mmd", "flowchart LR\n  A --> B"]);
    root.style.setProperty("--card-background", "#101820");
    root.style.setProperty("--text", "#f2f2f2");
    root.style.setProperty("--primary", "#33cc99");

    enhanceMarkdownDiagrams(root, "dark");
    await settle();

    const [{ theme }] = renderMermaid.mock.calls[0] as [{ theme: () => { theme: string; themeVariables?: Record<string, unknown> } }];
    expect(theme()).toMatchObject({ theme: "base", themeVariables: { mainBkg: "#101820", primaryTextColor: "#f2f2f2", primaryBorderColor: "#33cc99" } });
  });

  it("falls back to the light or dark diagram theme when the layout gives no solid colors", async () => {
    renderMermaid.mockResolvedValue(SVG);
    const root = documentWith(["mermaid", "flowchart LR\n  A --> B"]);

    enhanceMarkdownDiagrams(root, "light");
    await settle();

    const [{ theme }] = renderMermaid.mock.calls[0] as [{ theme: () => { theme: string } }];
    expect(theme()).toEqual({ theme: "default" });
  });

  it("adds zoom, pan and reset controls that move the drawing", async () => {
    renderMermaid.mockResolvedValue(SVG);
    const root = documentWith(["mermaid", "flowchart LR\n  A --> B"]);

    enhanceMarkdownDiagrams(root, "light", { ...DEFAULT_DIAGRAM_CONTROL_LABELS, controls: "Vista do diagrama", zoomIn: "Ampliar" });
    await settle();

    const controls = root.querySelector<HTMLElement>("[data-markdown-diagram-controls]");
    const canvas = root.querySelector<HTMLElement>("[data-markdown-diagram-canvas]");
    const press = (name: string) => controls?.querySelector<HTMLButtonElement>(`[data-markdown-diagram-control="${name}"]`)?.click();
    expect(controls?.getAttribute("role")).toBe("group");
    expect(controls?.getAttribute("aria-label")).toBe("Vista do diagrama");
    expect([...(controls?.querySelectorAll("button") ?? [])].map((button) => button.getAttribute("aria-label"))).toEqual([
      "Ampliar", "Zoom out", "Reset view", "Pan up", "Pan down", "Pan left", "Pan right",
    ]);

    press("zoomIn");
    press("right");
    press("down");
    expect(canvas?.style.transform).toBe("translate(-48px, -48px) scale(1.25)");
    press("reset");
    expect(canvas?.style.transform).toBe("translate(0px, 0px) scale(1)");
  });

  it("drags the drawing with a mouse and leaves a finger to scroll the page", async () => {
    renderMermaid.mockResolvedValue(SVG);
    const root = documentWith(["mermaid", "flowchart LR\n  A --> B"]);
    enhanceMarkdownDiagrams(root, "light");
    await settle();
    const viewport = root.querySelector<HTMLElement>("[data-markdown-diagram-image]");
    const canvas = root.querySelector<HTMLElement>("[data-markdown-diagram-canvas]");
    const pointer = (type: string, pointerType: string, clientX: number, clientY: number) => {
      const event = new MouseEvent(type, { bubbles: true, button: 0, clientX, clientY });
      Object.defineProperties(event, { pointerType: { value: pointerType }, pointerId: { value: 1 } });
      viewport?.dispatchEvent(event);
    };

    pointer("pointerdown", "touch", 0, 0);
    pointer("pointermove", "touch", 30, 30);
    expect(canvas?.style.transform).toBe("");

    pointer("pointerdown", "mouse", 10, 10);
    pointer("pointermove", "mouse", 25, 4);
    pointer("pointerup", "mouse", 25, 4);
    pointer("pointermove", "mouse", 90, 90);
    expect(canvas?.style.transform).toBe("translate(15px, -6px) scale(1)");
  });

  it("offers full screen where the browser has it", async () => {
    renderMermaid.mockResolvedValue(SVG);
    const requestFullscreen = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(HTMLElement.prototype, "requestFullscreen", { configurable: true, value: requestFullscreen });
    const root = documentWith(["mermaid", "flowchart LR\n  A --> B"]);

    enhanceMarkdownDiagrams(root, "light");
    await settle();
    root.querySelector<HTMLButtonElement>('[data-markdown-diagram-control="fullscreen"]')?.click();

    expect(requestFullscreen).toHaveBeenCalledTimes(1);
    Reflect.deleteProperty(HTMLElement.prototype, "requestFullscreen");
  });

  it("shows the source when the diagram cannot be drawn", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    renderMermaid.mockRejectedValue(new Error("syntax"));
    const root = documentWith(["mmd", "not a diagram"]);

    enhanceMarkdownDiagrams(root, "dark");
    await vi.waitFor(() => expect(warn).toHaveBeenCalled());

    expect(root.querySelector("pre > code.language-mmd")?.textContent).toBe("not a diagram");
    expect(root.querySelector("[data-markdown-diagram-image] svg")).toBeNull();
    warn.mockRestore();
  });
});
