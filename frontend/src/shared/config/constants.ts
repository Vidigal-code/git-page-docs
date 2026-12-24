export const PROJECT_FOOTER_URL = "https://github.com/Vidigal-code/git-page-docs";
/** Site-relative path of the empty WebVTT file shipped under `public/`. */
export const EMPTY_CAPTIONS_PATH = "/captions/empty.vtt";
/** Page that presents the project chapter by chapter; it only exists in repository-search builds. */
export const INTRODUCTION_GUIDE_PATH = "/introduction-guide";
/** Page where a code example is written from nothing; it only exists in repository-search builds. */
export const CODE_STUDIO_PATH = "/code-studio";
/** Site-relative path of what a build keeps of the repository its site is built from, which the page of that repository reads at once. */
export const SITE_FILES_PATH = "/site-files.json";

/**
 * URL query param for active theme layout id (e.g. theme=aurora-dark).
 * Reflected in the URL only for explicit choices (param present on arrival or
 * user action) so it never outranks a repository's configured defaultTheme.
 */
export const THEME_URL_PARAM = "theme";
/** The query param beside it that says the mode of that theme. */
export const THEME_MODE_URL_PARAM = "modetheme";
/** The parameter of the address that names the language a site is read in. */
export const LANGUAGE_URL_PARAM = "lang";
/** The address parameter of the language of the menu, which is the one the page is read in. */
export const MENU_URL_PARAM = "menu";
/** The address parameter of the page: the number of its route. */
export const PAGE_URL_PARAM = "id";

/** Below this width selector controls open as a centered modal instead of a dropdown or native select. */
export const SMALL_SCREEN_MEDIA_QUERY = "(max-width: 768px)";

/** Base path for gitpagedocs config files. */
export const CONFIG_BASE = "gitpagedocs/config";

/** Supported config file extensions. */
export { MAIN_CONFIG_EXTENSIONS as CONFIG_EXTENSIONS } from "@gitpagedocs/tools/config-format";

/** Default config path for remote repository config. */
export const DEFAULT_CONFIG_PATH = "gitpagedocs/config.json";

/** How long the run of a program is waited for when its page does not say, in milliseconds. */
export const DEFAULT_RUN_TIMEOUT_MS = 10_000;

/** Default content hierarchy. */
export const DEFAULT_HIERARCHY = { home: 0, md: 1, sourceViewer: 2, html: 3, video: 4, audio: 5, pdf: 6, mmd: 7, code: 8, downloads: 9, links: 10 } as const;
