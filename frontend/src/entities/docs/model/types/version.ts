export interface VersionRepositoryLink {
  name: string;
  url: string;
}

/** A date pattern such as `dd/MM/yyyy`: one for every language, or one per language. */
export type UpdateDateFormat = string | Record<string, string>;

export interface VersionEntry {
  id: string;
  path: string;
  projectLink?: string;
  previewProject?: string;
  /** ISO date (`2026-12-06`, optionally with `T14:30`); any other text is shown as written. */
  updateDate?: string;
  /** Overrides `versionControl.updateDateFormat` for this version. */
  updateDateFormat?: UpdateDateFormat;
  branch?: string | VersionRepositoryLink[];
  release?: string | VersionRepositoryLink[];
  commit?: string | VersionRepositoryLink[];
  sourceViewer?: boolean;
  sourceViewerPath?: string;
}

export interface VersionControlConfig {
  /** How `updateDate` is shown in each language. */
  updateDateFormat?: UpdateDateFormat;
  versions: VersionEntry[];
}
