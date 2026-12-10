import { getLangMenuLabelFromMenu, type LanguageCode, type SiteConfig } from "@/entities/docs";
import type { MarkdownViewLabels } from "@/features/source-code-highlight";

type LabelSource = readonly [key: string, fallback: string];
type LabelSources<T> = Readonly<Record<keyof T, LabelSource>>;
type LangMenu = SiteConfig["langmenu"] | undefined;

/** Language-menu key and English fallback of every text added to a rendered document. */
const DOCUMENT_LABEL_SOURCES: LabelSources<Omit<MarkdownViewLabels, "diagram">> = {
  copyCode: ["markdownCopyCode", "Copy"],
  copied: ["mmdCopied", "Copied"],
  copyError: ["mmdCopyError", "Could not copy"],
};

const DIAGRAM_LABEL_SOURCES: LabelSources<MarkdownViewLabels["diagram"]> = {
  controls: ["markdownDiagramControls", "Diagram view"],
  zoomIn: ["mmdZoomIn", "Zoom in"],
  zoomOut: ["mmdZoomOut", "Zoom out"],
  reset: ["mmdResetView", "Reset view"],
  up: ["mmdPanUp", "Move up"],
  down: ["mmdPanDown", "Move down"],
  left: ["mmdPanLeft", "Move left"],
  right: ["mmdPanRight", "Move right"],
  fullscreen: ["markdownDiagramFullscreen", "Full screen"],
};

/** Keys the language bundles must provide for a rendered document. */
export const MARKDOWN_VIEW_LABEL_KEYS: readonly string[] = [...Object.values(DOCUMENT_LABEL_SOURCES), ...Object.values(DIAGRAM_LABEL_SOURCES)].map(([key]) => key);

function resolve<T>(sources: LabelSources<T>, langmenu: LangMenu, language: LanguageCode): T {
  const menu = langmenu ?? {};
  const entries = (Object.entries(sources) as [string, LabelSource][]).map(([name, [key, fallback]]) => [name, getLangMenuLabelFromMenu(menu, language, key, fallback)]);
  return Object.fromEntries(entries) as T;
}

export function resolveMarkdownViewLabels(langmenu: LangMenu, language: LanguageCode): MarkdownViewLabels {
  return {
    ...resolve<Omit<MarkdownViewLabels, "diagram">>(DOCUMENT_LABEL_SOURCES, langmenu, language),
    diagram: resolve<MarkdownViewLabels["diagram"]>(DIAGRAM_LABEL_SOURCES, langmenu, language),
  };
}
