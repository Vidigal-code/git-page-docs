import { getLangMenuLabelFromMenu, type LanguageCode, type SiteConfig } from "@/entities/docs";

/** Language-menu key and English fallback of every text the diagram container shows. */
const MMD_LABEL_SOURCES = {
  title: ["titleHeaderMenuMmd", "Diagrams"],
  zoomIn: ["mmdZoomIn", "Zoom in"],
  zoomOut: ["mmdZoomOut", "Zoom out"],
  resetView: ["mmdResetView", "Reset view"],
  viewportHint: ["mmdViewportHint", "Drag or scroll to move. Use Ctrl + scroll or the buttons to zoom."],
  showSource: ["mmdShowSource", "Show source"],
  hideSource: ["mmdHideSource", "Hide source"],
  copySource: ["mmdCopySource", "Copy source"],
  copied: ["mmdCopied", "Copied"],
  copyError: ["mmdCopyError", "Could not copy"],
  downloadSource: ["mmdDownloadSource", "Download .mmd"],
  downloadSvg: ["mmdDownloadSvg", "Download SVG"],
  scenario: ["mmdScenario", "Scenario"],
  play: ["mmdPlay", "Play"],
  pause: ["mmdPause", "Pause"],
  previous: ["mmdPrevious", "Previous step"],
  next: ["mmdNext", "Next step"],
  restart: ["mmdRestart", "Restart"],
  speed: ["mmdSpeed", "Speed"],
  step: ["mmdStep", "Step"],
  notStarted: ["mmdNotStarted", "Press play or go to the next step to start the scenario."],
  outcomeSuccess: ["mmdOutcomeSuccess", "Success"],
  outcomeFailure: ["mmdOutcomeFailure", "Failure"],
  loading: ["mmdLoading", "Rendering diagram..."],
  unavailable: ["mmdUnavailable", "The diagram is unavailable."],
  renderError: ["mmdRenderError", "The diagram could not be rendered. Check its source."],
  issues: ["mmdIssues", "Problems found in the diagram files"],
} as const satisfies Record<string, readonly [key: string, fallback: string]>;

export type MmdLabels = Record<keyof typeof MMD_LABEL_SOURCES, string>;

export function resolveMmdLabels(langmenu: SiteConfig["langmenu"] | undefined, language: LanguageCode): MmdLabels {
  const menu = langmenu ?? {};
  return Object.fromEntries(
    Object.entries(MMD_LABEL_SOURCES).map(([name, [key, fallback]]) => [name, getLangMenuLabelFromMenu(menu, language, key, fallback)]),
  ) as MmdLabels;
}

/** Keys the language bundles must provide for the diagram container. */
export const MMD_LABEL_KEYS: readonly string[] = Object.values(MMD_LABEL_SOURCES).map(([key]) => key);
