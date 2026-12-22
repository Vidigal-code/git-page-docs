import type { GitPageDocsConfig } from "./config";
import type { DocsContent, LoadedPage, PathToPageEntry } from "./content";
import type { VersionEntry } from "./version";
import type { LayoutsConfig, ThemeTemplate } from "./theme";
import type { LanguageCode, UiTranslationsConfig } from "./site";
import type { OutdatedConfigKey } from "@gitpagedocs/tools/config-format";

/** Why a documentation site cannot be rendered from its configuration. */
export type ConfigError = OutdatedFormatError | UnusablePartError;

/** The configuration uses keys of a format that is no longer read. */
export interface OutdatedFormatError {
  readonly kind: "outdatedFormat";
  /** Repository-relative path of the configuration file at fault. */
  readonly file: string;
  readonly keys: readonly OutdatedConfigKey[];
}

/** A file the configuration names in `extends` could not be joined to it. */
export interface UnusablePartError {
  readonly kind: "unusablePart";
  /** Repository-relative path of the configuration that names the file. */
  readonly file: string;
  /** What is wrong, naming the file, as the reader of the configuration tells it. */
  readonly reason: string;
}

/** A file that kept the layouts of a project from being used. */
export interface LayoutsIssue {
  readonly kind: "missing" | "invalid";
  /** Path in the project, or web address. */
  readonly file: string;
}

export interface LoadedDocsData {
  config: GitPageDocsConfig;
  docs: DocsContent[];
  pages: LoadedPage[];
  pathToPageMap: Record<string, PathToPageEntry>;
  showRepositorySearchHome?: boolean;
  availableVersions: VersionEntry[];
  activeVersionId?: string;
  activeVersion?: VersionEntry;
  activeRepository: {
    owner?: string;
    repo?: string;
    requested?: boolean;
    hasGitPageDocs?: boolean;
    /**
     * Whose documentation it is: the one of this site ("local"), the one of a
     * repository the reader visits ("remote"), or one kept in the memory of
     * the page that edits it ("memory"). Only the one of this site is given
     * the origin of the site and decides the settings of its chat.
     */
    source: "local" | "remote" | "memory";
  };
  availableLanguages: LanguageCode[];
  /** The address of the folder that holds the JSON contexts of each language of the version shown; a language without one is not listed. */
  jsonContextFolders?: Record<LanguageCode, string>;
  layoutsConfig: LayoutsConfig;
  themes: Record<string, ThemeTemplate>;
  /** Set when the official layouts are shown because the ones of the project cannot be used. */
  layoutsIssues?: readonly LayoutsIssue[];
  /** Set when the configuration cannot be rendered; the reader sees the error instead of the documentation. */
  configError?: ConfigError;
}

/**
 * What a screen shown in place of the documentation reads of it: the settings
 * of the site, the words of the footer, the layouts and whose documentation it
 * is. A page that carries this, and not the documentation, is far lighter.
 */
export interface ShellDocsData {
  config: Pick<GitPageDocsConfig, "site"> & { translations?: Pick<UiTranslationsConfig, "footer"> };
  activeVersion?: Pick<VersionEntry, "projectLink">;
  activeRepository: LoadedDocsData["activeRepository"];
  availableLanguages: LanguageCode[];
  layoutsConfig: LayoutsConfig;
  themes: Record<string, ThemeTemplate>;
}
