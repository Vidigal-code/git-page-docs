import type { LoadedDocsData } from "@/entities/docs";
import { useDocsShellPopups } from "./use-docs-shell-popups";
import { useThemeSelection } from "@/features/theme-switcher";
import { useDocsShellLanguageState } from "./use-docs-shell-language-state";
import { useDocsShellNavigationState } from "./use-docs-shell-navigation-state";

export function useDocsShellState(
  data: LoadedDocsData,
  opts: {
    languageStorageKey: string;
    themeModeStorageKey: string;
    themeLayoutStorageKey: string;
    blockMenuOnNav: boolean;
    /** How the desktop sidebar is until the reader opens or closes it; closed when left out. */
    sidebarOpenByDefault?: boolean;
    /** Whether the menu is closed for now, whatever the reader chose: see `ShellHost`. */
    isSidebarAside?: boolean;
    searchParams: URLSearchParams;
    pathname: string | null;
    getCurrentSearchParams: () => URLSearchParams;
    replaceUrlWithoutNavigation: (path: string, params: URLSearchParams) => void;
    /** The theme the page that hosts the documentation asks for, in place of the one the reader chose. */
    shownThemeId?: string;
  },
) {
  const popups = useDocsShellPopups(opts.sidebarOpenByDefault, opts.isSidebarAside);
  const defaultLanguage = data.config.site.defaultLanguage;
  const configuredDefaultMode = data.config.site.defaultThemeMode === "light" ? "light" : "dark";
  const initialThemeBaseId = data.config.site.defaultTheme || data.layoutsConfig.layouts[0]?.id;

  const pathname = opts.pathname ?? "/";

  const themeState = useThemeSelection({
    scope: "document",
    layouts: data.layoutsConfig.layouts,
    themeSelectionMode: data.config.site.hideThemeSelector ? "fixed" : "selectable",
    configuredDefaultMode,
    initialThemeBaseId,
    shownThemeId: opts.shownThemeId,
    searchParams: opts.searchParams,
    themeModeStorageKey: opts.themeModeStorageKey,
    themeLayoutStorageKey: opts.themeLayoutStorageKey,
    pathname,
    getCurrentSearchParams: opts.getCurrentSearchParams,
    replaceUrlWithoutNavigation: opts.replaceUrlWithoutNavigation,
  });

  const languageState = useDocsShellLanguageState({
    defaultLanguage,
    availableLanguages: data.availableLanguages,
    languageStorageKey: opts.languageStorageKey,
    searchParams: opts.searchParams,
    pathname,
    getCurrentSearchParams: opts.getCurrentSearchParams,
    replaceUrlWithoutNavigation: opts.replaceUrlWithoutNavigation,
  });

  const navigationState = useDocsShellNavigationState({
    data,
    language: languageState.language,
    setSidebarOpen: popups.setSidebarOpen,
    setMenuOpen: popups.setMenuOpen,
    blockSidebarOpenOnNav: opts.blockMenuOnNav,
  });

  return {
    ...popups,
    ...themeState,
    ...languageState,
    ...navigationState,
  };
}
