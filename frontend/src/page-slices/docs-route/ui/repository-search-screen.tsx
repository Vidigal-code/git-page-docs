"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  buildFooterConfigFromData,
  getLanguageLabelFromMenu,
  getLangMenuLabelFromMenu,
  toSearchShellCssVars,
  type LanguageCode,
  type LoadedDocsData,
} from "@/entities/docs";
import { RepositorySearchForm } from "@/features/repository-search-form";
import { SourceViewerLink } from "@/features/source-viewer-link";
import {
  DEFAULT_SOURCE_VIEWER_BRANCH,
  SOURCE_VIEWER_BASE_PATH,
  buildSourceViewerPath,
} from "@/entities/source-viewer";
import { SearchShellHeader, useStandaloneShellPreferences } from "@/widgets/search-shell-header";
import { SearchShellLayout } from "@/widgets/search-shell-layout";
import { PROJECT_FOOTER_URL, THEME_URL_PARAM } from "@/shared/config/constants";
import { getBasePath, trimSlashes } from "@/shared/lib/base-path";
import { resolveHeaderIconConfig } from "@/shared/lib/resolve-site-assets";
import { resolveControlIcon } from "@/shared/lib/icons/resolve-control-icon";
import styles from "./repository-search-screen.module.css";

export function RepositorySearchScreen({
  data,
  repositoryNotUsingGitPageDocs,
}: Readonly<{
  data: LoadedDocsData;
  repositoryNotUsingGitPageDocs: boolean;
}>) {
  const router = useRouter();
  const defaultLanguage = data.config.site.defaultLanguage;
  const configuredDefaultMode = data.config.site.ThemeModeDefault === "light" ? "light" : "dark";
  const initialThemeBaseId = data.config.site.ThemeDefault || data.layoutsConfig.layouts[0]?.id;
  const siteName = data.config.site.name ?? "GitPageDocs";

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
    siteName,
    defaultLanguage,
    availableLanguages: repositoryNotUsingGitPageDocs ? (["en", "pt", "es"] as LanguageCode[]) : data.availableLanguages,
    layouts: data.layoutsConfig.layouts,
    themeSelectionMode: data.config.site.HideThemeSelector ? "fixed" : "selectable",
    configuredDefaultMode,
    initialThemeBaseId,
  });

  const [ownerInput, setOwnerInput] = useState(data.activeRepository.owner ?? "");
  const [repoInput, setRepoInput] = useState(data.activeRepository.repo ?? "");
  const searchLanguages: LanguageCode[] = repositoryNotUsingGitPageDocs
    ? (["en", "pt", "es"] as LanguageCode[])
    : data.availableLanguages;

  const activeTheme = data.themes[activeLayout?.id ?? ""];
  const cssVars = useMemo(() => toSearchShellCssVars(activeTheme), [activeTheme]);

  const basePath = getBasePath();
  const headerIconConfig = useMemo(
    () => resolveHeaderIconConfig(data.config.site, activeLayout?.mode ?? "dark", basePath),
    [data.config.site, activeLayout?.mode, basePath],
  );
  const {
    iconImage,
    headerName,
    useReactIcon: useReactHeaderIcon,
    reactIconTag: reactHeaderIconTag,
    reactIconStyle: headerReactIconStyle,
    iconImgWidth: iconImageMenuHeaderImgWidth,
    iconImgHeight: iconImageMenuHeaderImgHeight,
  } = headerIconConfig;

  const ownerLabel = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "searchOwnerLabel", "Owner");
  const repoLabel = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "searchRepoLabel", "Repository");
  const searchLabel = getLangMenuLabelFromMenu(data.config.site.langmenu, language, "searchButtonLabel", "Search");

  const localizedMessage = {
    pt: "GitPageDocs Não instalado.",
    en: "GitPageDocs is not installed.",
    es: "GitPageDocs no está instalado.",
  }[language];

  const localizedDescription = {
    pt: "Informe usuario e repositorio para abrir a documentacao remota.",
    en: "Enter owner and repository to open remote documentation.",
    es: "Ingresa usuario y repositorio para abrir la documentacion remota.",
  }[language];

  const currentMessage = repositoryNotUsingGitPageDocs ? localizedMessage : localizedDescription;
  const footerEnabled = data.config.site.FooterEnabled !== false;

  const sourceViewerHint = getLangMenuLabelFromMenu(
    data.config.site.langmenu,
    language,
    "sourceViewerEntryHint",
    "Browse a repository's files without opening its documentation.",
  );
  const sourceViewerAction = getLangMenuLabelFromMenu(
    data.config.site.langmenu,
    language,
    "sourceViewerEntryAction",
    "Open the source viewer",
  );
  // Point the viewer at whatever the visitor already typed, so the reference
  // continues their search instead of restarting it on the default repository.
  const sourceViewerHref = useMemo(() => {
    const owner = ownerInput.trim();
    const repo = repoInput.trim();
    if (!owner || !repo) {
      return SOURCE_VIEWER_BASE_PATH;
    }
    return buildSourceViewerPath({ owner, repo, branch: DEFAULT_SOURCE_VIEWER_BRANCH, path: "" });
  }, [ownerInput, repoInput]);

  // Read #/owner/repo only once to avoid URL/React state races after first mount.
  useEffect(() => {
    if (typeof window !== "undefined" && window.location.hash.startsWith("#/")) {
      const parts = window.location.hash.slice(2).split("/").filter(Boolean);
      if (parts.length >= 2 && (!ownerInput || !repoInput)) {
        setOwnerInput(parts[0]);
        setRepoInput(parts[1]);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- mount-only sync from legacy hash route.
  }, []);

  function onSearch() {
    const owner = trimSlashes(ownerInput.trim());
    const repo = trimSlashes(repoInput.trim());
    if (!owner || !repo) {
      return;
    }
    const targetPath = `/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/`;
    const params = new URLSearchParams();
    if (activeLayout) {
      params.set(THEME_URL_PARAM, activeLayout.id);
      if (activeLayout.mode) params.set("modetheme", activeLayout.mode);
    }
    const query = params.toString();
    router.push(query ? `${targetPath}?${query}` : targetPath);
  }

  const header = (backgroundControl: ReactNode) => (
    <SearchShellHeader
      langmenu={data.config.site.langmenu}
      additionalControls={backgroundControl}
      languageSelectorIcon={resolveControlIcon(data.config.site, { name: "LanguageSelector", mode: activeLayout?.mode ?? "dark" })}
      themeSelectorIcon={resolveControlIcon(data.config.site, { name: "ThemeSelector", mode: activeLayout?.mode ?? "dark" })}
      hideThemeSelector={data.config.site.HideThemeSelector}
      themeVarsStyle={cssVars}
      siteName={headerName}
      basePath={basePath}
      language={language}
      languages={searchLanguages}
      onLanguageChange={onLanguageChange}
      activeThemeId={activeThemeId}
      layouts={data.layoutsConfig.layouts}
      onThemeChange={onThemeChange}
      nextModeIsDark={nextModeIsDark}
      canToggleMode={canToggleMode}
      onToggleMode={onToggleMode}
      iconImage={iconImage}
      iconImgWidth={iconImageMenuHeaderImgWidth}
      iconImgHeight={iconImageMenuHeaderImgHeight}
      useReactHeaderIcon={useReactHeaderIcon}
      reactHeaderIconTag={reactHeaderIconTag}
      headerReactIconStyle={headerReactIconStyle}
      getLanguageLabel={(lang) => getLanguageLabelFromMenu(data.config.site.langmenu, language, lang)}
    />
  );

  return (
    <SearchShellLayout
      header={header}
      footerEnabled={footerEnabled}
      projectFooterUrl={PROJECT_FOOTER_URL}
      language={language}
      style={cssVars}
      theme={activeTheme}
      backgroundEffects={data.config.site.backgroundEffects}
      siteConfig={data.config.site}
      footerConfig={buildFooterConfigFromData(data, language)}
    >
      <section className={styles.card}>
        <h1 className={styles.title}>{repositoryNotUsingGitPageDocs ? localizedMessage : "GitPageDocs"}</h1>
        <p className={styles.description}>{currentMessage}</p>
        <RepositorySearchForm
          owner={ownerInput}
          repo={repoInput}
          ownerLabel={ownerLabel}
          repoLabel={repoLabel}
          searchLabel={searchLabel}
          onOwnerChange={setOwnerInput}
          onRepoChange={setRepoInput}
          onSubmit={onSearch}
          classNames={{
            form: styles.form,
            input: styles.input,
            button: styles.button,
          }}
        />
        <SourceViewerLink
          href={sourceViewerHref}
          hint={sourceViewerHint}
          actionLabel={sourceViewerAction}
        />
      </section>
    </SearchShellLayout>
  );
}
