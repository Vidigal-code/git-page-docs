export const REMOTE_FETCH_TIMEOUT_MS = 12000;

/** Index file name inside a layouts folder. */
const LAYOUTS_CONFIG_FILENAME = "config.json";

/** Read older self-hosted catalogs after the canonical path. */
const LAYOUTS_CONFIG_FILENAMES = [LAYOUTS_CONFIG_FILENAME, "layoutsConfig.json"] as const;

/** The index files a layouts folder (with its trailing slash) can have, in order. */
export function layoutsConfigCandidates(dir: string): string[] {
    return LAYOUTS_CONFIG_FILENAMES.map((filename) => `${dir}${filename}`);
}

const OFFICIAL_REPOSITORY_URL = "https://github.com/Vidigal-code/git-page-docs";

/** Preferred official layouts home (this repository's `gitpagelayouts/` folder). */
export const OFFICIAL_LAYOUTS_CONFIG_URL =
    `${OFFICIAL_REPOSITORY_URL}/blob/main/gitpagelayouts/config.json`;

/** Official layouts config URLs to try in order. */
export const OFFICIAL_LAYOUTS_CONFIG_URLS = [OFFICIAL_LAYOUTS_CONFIG_URL] as const;

/** The official layouts, as a page to visit. */
export const OFFICIAL_LAYOUTS_PAGE_URL = `${OFFICIAL_REPOSITORY_URL}/tree/main/gitpagelayouts`;

export const OFFICIAL_LAYOUTS_TEMPLATES_URL =
    `${OFFICIAL_REPOSITORY_URL}/blob/main/gitpagelayouts/templates`;
