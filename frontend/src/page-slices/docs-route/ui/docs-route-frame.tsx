"use client";

import { useMemo, type ReactNode } from "react";
import {
  buildFooterConfigFromData,
  getLanguageLabelFromMenu,
  toSearchShellCssVars,
  type LanguageCode,
  type LoadedDocsData,
} from "@/entities/docs";
import { SearchShellHeader, useStandaloneShellPreferences } from "@/widgets/search-shell-header";
import { SearchShellLayout } from "@/widgets/search-shell-layout";
import { PROJECT_FOOTER_URL } from "@/shared/config/constants";
import { getBasePath } from "@/shared/lib/base-path";
import { resolveHeaderIconConfig } from "@/shared/lib/resolve-site-assets";
import { resolveControlIcon } from "@/shared/lib/icons/resolve-control-icon";

/** Languages offered when the documentation itself cannot provide its own list. */
export const STANDALONE_LANGUAGES: LanguageCode[] = ["en", "pt", "es"];

/** What the framed content needs to know about the reader's current choices. */
export interface DocsRouteFrameContext {
  language: LanguageCode;
  activeLayout: ReturnType<typeof useStandaloneShellPreferences>["activeLayout"];
}

interface DocsRouteFrameProps {
  data: LoadedDocsData;
  languages: LanguageCode[];
  children: (context: DocsRouteFrameContext) => ReactNode;
}

/**
 * Header, theme, language selector and footer shared by the screens a docs
 * route shows in place of the documentation.
 */
export function DocsRouteFrame({ data, languages, children }: Readonly<DocsRouteFrameProps>) {
  const { site } = data.config;
  const {
    language,
    onLanguageChange,
    activeThemeId,
    onThemeChange,
    onToggleMode,
    activeLayout,
    nextModeIsDark,
    canToggleMode,
  } = useStandaloneShellPreferences({
    siteName: site.name ?? "GitPageDocs",
    defaultLanguage: site.defaultLanguage,
    availableLanguages: languages,
    layouts: data.layoutsConfig.layouts,
    themeSelectionMode: site.hideThemeSelector ? "fixed" : "selectable",
    configuredDefaultMode: site.defaultThemeMode === "light" ? "light" : "dark",
    initialThemeBaseId: site.defaultTheme || data.layoutsConfig.layouts[0]?.id,
  });

  const mode = activeLayout?.mode ?? "dark";
  const activeTheme = data.themes[activeLayout?.id ?? ""];
  const cssVars = useMemo(() => toSearchShellCssVars(activeTheme), [activeTheme]);
  const basePath = getBasePath();
  const headerIcon = useMemo(() => resolveHeaderIconConfig(site, mode, basePath), [site, mode, basePath]);

  const header = (backgroundControl: ReactNode) => (
    <SearchShellHeader
      langmenu={site.langmenu}
      additionalControls={backgroundControl}
      languageSelectorIcon={resolveControlIcon(site, { name: "LanguageSelector", mode })}
      themeSelectorIcon={resolveControlIcon(site, { name: "ThemeSelector", mode })}
      hideThemeSelector={site.hideThemeSelector}
      themeVarsStyle={cssVars}
      siteName={headerIcon.headerName}
      basePath={basePath}
      language={language}
      languages={languages}
      onLanguageChange={onLanguageChange}
      activeThemeId={activeThemeId}
      layouts={data.layoutsConfig.layouts}
      onThemeChange={onThemeChange}
      nextModeIsDark={nextModeIsDark}
      canToggleMode={canToggleMode}
      onToggleMode={onToggleMode}
      iconImage={headerIcon.iconImage}
      iconImgWidth={headerIcon.iconImgWidth}
      iconImgHeight={headerIcon.iconImgHeight}
      useReactHeaderIcon={headerIcon.useReactIcon}
      reactHeaderIconTag={headerIcon.reactIconTag}
      headerReactIconStyle={headerIcon.reactIconStyle}
      getLanguageLabel={(target) => getLanguageLabelFromMenu(site.langmenu, language, target)}
    />
  );

  return (
    <SearchShellLayout
      header={header}
      footerEnabled={site.footerEnabled !== false}
      projectFooterUrl={PROJECT_FOOTER_URL}
      language={language}
      style={cssVars}
      theme={activeTheme}
      backgroundEffects={site.backgroundEffects}
      siteConfig={site}
      footerConfig={buildFooterConfigFromData(data, language)}
    >
      {children({ language, activeLayout })}
    </SearchShellLayout>
  );
}
