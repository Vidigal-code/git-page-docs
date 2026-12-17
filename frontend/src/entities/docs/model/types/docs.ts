import type { GitPageDocsConfig } from "./config";
import type { DocsContent, LoadedPage, PathToPageEntry } from "./content";
import type { VersionEntry } from "./version";
import type { LayoutsConfig, ThemeTemplate } from "./theme";
import type { LanguageCode } from "./site";
import type { OutdatedConfigKey } from "@gitpagedocs/tools/config-format";

/** Why a documentation site cannot be rendered from its configuration. */
export interface ConfigError {
  readonly kind: "outdatedFormat";
  /** Repository-relative path of the configuration file at fault. */
  readonly file: string;
  readonly keys: readonly OutdatedConfigKey[];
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
    source: "local" | "remote";
  };
  availableLanguages: LanguageCode[];
  layoutsConfig: LayoutsConfig;
  themes: Record<string, ThemeTemplate>;
  /** Set when the official layouts are shown because the ones of the project cannot be used. */
  layoutsIssues?: readonly LayoutsIssue[];
  /** Set when the configuration cannot be rendered; the reader sees the error instead of the documentation. */
  configError?: ConfigError;
}
