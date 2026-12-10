"use client";

import { useMemo, type CSSProperties, type ReactNode } from "react";
import { getLanguageLabelFromMenu, toSearchShellCssVars, type LanguageCode } from "@/entities/docs";
import { getBasePath } from "@/shared/lib/base-path";
import { resolveControlIcon } from "@/shared/lib/icons/resolve-control-icon";
import { resolveHeaderIconConfig } from "@/shared/lib/resolve-site-assets";
import { SearchShellHeader } from "../ui/search-shell-header";
import { useStandaloneShellConfig } from "./use-standalone-shell-config";
import { useStandaloneShellPreferences } from "./use-standalone-shell-preferences";

/** Languages the pages that stand on their own (the guide, the code studio) are written in. */
const STANDALONE_LANGUAGES: LanguageCode[] = ["en", "pt", "es"];
/** Layout these pages open with when the site does not fix one. */
const DEFAULT_LAYOUT_ID = "aurora-dark";
const DEFAULT_SITE_NAME = "GitPageDocs";
const FALLBACK_LANGMENU = {
  en: { en: "English", pt: "Português", es: "Español" },
  pt: { en: "English", pt: "Português", es: "Español" },
  es: { en: "English", pt: "Português", es: "Español" },
} as const;

type StandaloneConfig = ReturnType<typeof useStandaloneShellConfig>;
type ThemeTemplate = NonNullable<NonNullable<StandaloneConfig["config"]>["themes"]>[string];

export interface StandaloneShell {
  siteConfig: StandaloneConfig["siteConfig"];
  language: LanguageCode;
  mode: "light" | "dark";
  activeTheme: ThemeTemplate | undefined;
  activeThemeId: string;
  cssVars: CSSProperties;
  basePath: string;
  /** The header of the page; `additionalControls` are the controls the layout adds to it. */
  header: (additionalControls: ReactNode) => ReactNode;
}

/**
 * What a page outside the documentation needs to look like the rest of the
 * site: the configuration it loads by itself, the language and theme the
 * reader chose, and the header with their selectors.
 */
export function useStandaloneShell(): StandaloneShell {
  const { config, siteConfig } = useStandaloneShellConfig();
  const layouts = useMemo(() => config?.layoutsConfig?.layouts ?? [], [config]);
  const themes = config?.themes ?? {};
  const fixedTheme = Boolean(siteConfig.hideThemeSelector);
  const initialThemeBaseId = (fixedTheme ? siteConfig.defaultTheme : undefined)
    || layouts.find((layout) => layout.id === DEFAULT_LAYOUT_ID)?.id || layouts[0]?.id;

  const preferences = useStandaloneShellPreferences({
    siteName: siteConfig?.name ?? DEFAULT_SITE_NAME,
    defaultLanguage: "en",
    availableLanguages: STANDALONE_LANGUAGES,
    layouts,
    themeSelectionMode: fixedTheme ? "fixed" : "selectable",
    configuredDefaultMode: fixedTheme && siteConfig.defaultThemeMode === "light" ? "light" : "dark",
    initialThemeBaseId,
  });
  const { language, activeLayout, activeThemeId } = preferences;

  const mode = activeLayout?.mode ?? "dark";
  const activeTheme = themes[activeLayout?.id ?? ""];
  const cssVars = useMemo(() => toSearchShellCssVars(activeTheme), [activeTheme]);
  const basePath = getBasePath();
  const headerIcon = useMemo(() => resolveHeaderIconConfig(siteConfig ?? undefined, mode, basePath), [siteConfig, mode, basePath]);

  const header = (additionalControls: ReactNode) => (
    <SearchShellHeader
      langmenu={siteConfig.langmenu}
      additionalControls={additionalControls}
      languageSelectorIcon={resolveControlIcon(siteConfig, { name: "LanguageSelector", mode })}
      themeSelectorIcon={resolveControlIcon(siteConfig, { name: "ThemeSelector", mode })}
      hideThemeSelector={siteConfig.hideThemeSelector}
      themeVarsStyle={cssVars}
      siteName={headerIcon.headerName}
      basePath={basePath}
      language={language}
      languages={STANDALONE_LANGUAGES}
      onLanguageChange={preferences.onLanguageChange}
      activeThemeId={activeThemeId}
      layouts={layouts}
      onThemeChange={preferences.onThemeChange}
      nextModeIsDark={preferences.nextModeIsDark}
      canToggleMode={preferences.canToggleMode}
      onToggleMode={preferences.onToggleMode}
      iconImage={headerIcon.iconImage}
      iconImgWidth={headerIcon.iconImgWidth}
      iconImgHeight={headerIcon.iconImgHeight}
      useReactHeaderIcon={headerIcon.useReactIcon}
      reactHeaderIconTag={headerIcon.reactIconTag}
      headerReactIconStyle={headerIcon.reactIconStyle}
      getLanguageLabel={(target) => getLanguageLabelFromMenu(siteConfig?.langmenu ?? FALLBACK_LANGMENU, language, target)}
    />
  );

  return { siteConfig, language, mode, activeTheme, activeThemeId, cssVars, basePath, header };
}
