import { expect, it } from "vitest";
import { compactSiteIcons, expandSiteIcons } from "@gitpagedocs/tools/config-format";
import { buildRootConfig } from "../builders/root-config-builder.mjs";

it("enables the menu animation control with configurable icons by default", () => {
  const site = compactSiteIcons(buildRootConfig().site);
  expect(site).toMatchObject({
    backgroundEffects: { enabled: true, overrides: { accessibility: { showPauseButton: true } } },
    icons: {
      backgroundAnimationPause: { tag: "FiPause" },
      backgroundAnimationResume: { tag: "FiPlay" },
    },
  });
});

it("generates icons for header controls, PDF actions and document navigation by default", () => {
  const site = compactSiteIcons(buildRootConfig().site);

  expect(expandSiteIcons(site)).toMatchObject({
    IconQuickNavigationReactIcones: true,
    IconLanguageSelectorReactIcones: true,
    IconThemeSelectorReactIcones: true,
    IconVersionSelectorReactIcones: true,
    IconJsonContextReactIcones: true,
    IconFocusModeReactIcones: true,
    IconPdfDownloadReactIcones: true,
    IconPdfOpenInNewTabReactIcones: true,
    IconDocumentPreviousReactIcones: true,
    IconDocumentNextReactIcones: true,
  });

  expect(site).toMatchObject({
    focusMode: { enabled: true },
    icons: {
      defaults: { reactIcon: true, size: "22px", colorDark: "currentColor", colorLight: "currentColor" },
      quickNavigation: {
        tag: "LuSearch",
      },
      languageSelector: {
        tag: "SiGoogletranslate",
      },
      themeSelector: {
        tag: "LuPencil",
      },
      versionSelector: {
        tag: "LuGitBranch",
      },
      jsonContext: {
        tag: "FiAlertCircle",
      },
      focusMode: {
        tag: "LuScanEye",
      },
      pdfDownload: {
        tag: "LuDownload",
      },
      pdfOpenInNewTab: {
        tag: "LuExternalLink",
      },
      documentPrevious: {
        tag: "LuChevronLeft",
      },
      documentNext: {
        tag: "LuChevronRight",
      },
    },
  });
});

it("enables configurable focus actions, nested menus and native narration by default", () => {
  expect(buildRootConfig().site).toMatchObject({
    focusMode: {
      copyEnabled: true,
      downloadEnabled: true,
      sectionNavigationEnabled: true,
      documentNavigationEnabled: true,
    },
    nestedMenusEnabled: true,
    accessibility: {
      enabled: true,
      narration: { enabled: true, defaultRate: 1, defaultVolume: 1 },
    },
    mediaExclusivePlayback: true,
  });
});
