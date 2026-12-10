export const PROJECT_FOOTER_URL = "https://github.com/Vidigal-code/git-page-docs";

/**
 * URL query param for active theme layout id (e.g. theme=aurora-dark).
 * Reflected in the URL only for explicit choices (param present on arrival or
 * user action) so it never outranks a repository's configured defaultTheme.
 */
export const THEME_URL_PARAM = "theme";

/** Below this width selector controls open as a centered modal instead of a dropdown or native select. */
export const SMALL_SCREEN_MEDIA_QUERY = "(max-width: 768px)";

/** Base path for gitpagedocs config files. */
export const CONFIG_BASE = "gitpagedocs/config";

/** Supported config file extensions. */
export const CONFIG_EXTENSIONS = [".json", ".js", ".ts"] as const;

/** Default config path for remote repository config. */
export const DEFAULT_CONFIG_PATH = "gitpagedocs/config.json";

/** Default content hierarchy. */
export const DEFAULT_HIERARCHY = { md: 0, sourceViewer: 1, html: 2, video: 3, audio: 4, pdf: 5, mmd: 6, code: 7, downloads: 8 } as const;
