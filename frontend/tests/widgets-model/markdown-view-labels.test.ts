import { describe, expect, it } from "vitest";
import { DEFAULT_MARKDOWN_VIEW_LABELS } from "@/features/source-code-highlight";
import { MARKDOWN_VIEW_LABEL_KEYS, resolveMarkdownViewLabels } from "@/widgets/docs-shell/model/markdown-view-labels";
// @ts-expect-error .mjs data module has no declaration file.
import { defaultLangMenu } from "../../../cli/data/i18n-langmenu.mjs";

describe("document labels", () => {
  it("has English fallbacks for every text", () => {
    const labels = resolveMarkdownViewLabels(undefined, "en");
    expect(Object.keys(labels).sort()).toEqual(Object.keys(DEFAULT_MARKDOWN_VIEW_LABELS).sort());
    expect(Object.keys(labels.diagram).sort()).toEqual(Object.keys(DEFAULT_MARKDOWN_VIEW_LABELS.diagram).sort());
    expect(labels.copyCode).toBe("Copy");
    expect(labels.diagram.fullscreen).toBe("Full screen");
  });

  it.each(["pt", "en", "es"])("is fully translated in %s", (language) => {
    const bundle = (defaultLangMenu as Record<string, Record<string, string>>)[language];
    for (const key of MARKDOWN_VIEW_LABEL_KEYS) expect(bundle[key], key).toEqual(expect.any(String));
    expect(resolveMarkdownViewLabels(defaultLangMenu, language).diagram.controls).toBe(bundle.markdownDiagramControls);
  });
});
