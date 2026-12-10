// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_MARKDOWN_ENHANCEMENT_LABELS, enhanceMarkdownCodeBlocks } from "@/shared/lib/markdown-enhancements";

const LABELS = { ...DEFAULT_MARKDOWN_ENHANCEMENT_LABELS, copyCode: "Copiar", copied: "Copiado", copyError: "Falhou" };

function documentOf(html: string): HTMLElement {
  const root = document.createElement("div");
  root.innerHTML = html;
  document.body.append(root);
  return root;
}

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("enhanceMarkdownCodeBlocks", () => {
  it("copies the code of a block and tells the result for a while", async () => {
    vi.useFakeTimers();
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    const root = documentOf('<pre><code class="language-ts">const a = 1;\n</code></pre>');

    enhanceMarkdownCodeBlocks(root, LABELS);
    const button = root.querySelector<HTMLButtonElement>("[data-markdown-code] > button[data-markdown-copy]");
    expect(button?.getAttribute("aria-label")).toBe("Copiar");
    button?.click();
    await vi.advanceTimersByTimeAsync(0);

    expect(writeText).toHaveBeenCalledWith("const a = 1;\n");
    expect(button?.dataset.state).toBe("copied");
    expect(button?.getAttribute("aria-label")).toBe("Copiado");
    await vi.advanceTimersByTimeAsync(2000);
    expect(button?.dataset.state).toBeUndefined();
    expect(button?.getAttribute("aria-label")).toBe("Copiar");
  });

  it("tells when the browser refuses to copy", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("navigator", { clipboard: { writeText: vi.fn().mockRejectedValue(new Error("denied")) } });
    const root = documentOf("<pre><code>x</code></pre>");

    enhanceMarkdownCodeBlocks(root, LABELS);
    const button = root.querySelector<HTMLButtonElement>("button[data-markdown-copy]");
    button?.click();
    await vi.advanceTimersByTimeAsync(0);

    expect(button?.dataset.state).toBe("failed");
    expect(button?.title).toBe("Falhou");
  });

  it("adds one button per block, once, and none to a diagram fence", () => {
    const root = documentOf('<pre><code>a</code></pre><pre><code class="language-mermaid">flowchart LR</code></pre><pre><code class="language-mmd">flowchart LR</code></pre>');

    enhanceMarkdownCodeBlocks(root, LABELS);
    enhanceMarkdownCodeBlocks(root, LABELS);

    expect(root.querySelectorAll("button[data-markdown-copy]")).toHaveLength(1);
    expect(root.querySelectorAll("[data-markdown-code]")).toHaveLength(1);
  });
});
