/** Texts of what is added to a rendered document, in the language of the reader. */
export interface MarkdownEnhancementLabels {
  copyCode: string;
  copied: string;
  copyError: string;
}

export const DEFAULT_MARKDOWN_ENHANCEMENT_LABELS: MarkdownEnhancementLabels = {
  copyCode: "Copy",
  copied: "Copied",
  copyError: "Could not copy",
};

/** How long the result of a copy stays on its button. */
const COPY_FEEDBACK_MS = 2000;
const DIAGRAM_CODE = /\blanguage-(?:mermaid|mmd)\b/;

type CopyState = "copied" | "failed";

function showCopyState(button: HTMLButtonElement, labels: MarkdownEnhancementLabels, state?: CopyState): void {
  const label = { copied: labels.copied, failed: labels.copyError, idle: labels.copyCode }[state ?? "idle"];
  if (state) button.dataset.state = state;
  else delete button.dataset.state;
  button.title = label;
  button.setAttribute("aria-label", label);
}

function createCopyButton(code: HTMLElement, labels: MarkdownEnhancementLabels): HTMLButtonElement {
  const button = document.createElement("button");
  button.type = "button";
  button.dataset.markdownCopy = "";
  showCopyState(button, labels);
  button.addEventListener("click", () => {
    navigator.clipboard.writeText(code.textContent ?? "")
      .then(() => "copied" as const, () => "failed" as const)
      .then((state) => {
        showCopyState(button, labels, state);
        setTimeout(() => showCopyState(button, labels), COPY_FEEDBACK_MS);
      });
  });
  return button;
}

/** Puts a copy button on every code block; a diagram fence keeps the controls of its diagram instead. */
export function enhanceMarkdownCodeBlocks(root: HTMLElement, labels: MarkdownEnhancementLabels): void {
  for (const code of root.querySelectorAll<HTMLElement>("pre > code")) {
    const pre = code.parentElement;
    if (!pre || DIAGRAM_CODE.test(code.className) || pre.parentElement?.dataset.markdownCode !== undefined) continue;
    const block = document.createElement("div");
    block.dataset.markdownCode = "";
    pre.before(block);
    block.append(pre, createCopyButton(code, labels));
  }
}
