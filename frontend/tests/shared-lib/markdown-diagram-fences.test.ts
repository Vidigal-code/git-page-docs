// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { enhanceMarkdownDiagrams } from "@/shared/lib/markdown-diagrams";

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
