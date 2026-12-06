export interface VersionRepositoryLink {
  name: string;
  url: string;
}

export interface VersionEntry {
  id: string;
  path: string;
  projectLink?: string;
  previewProject?: string;
  updateDate?: string;
  branch?: string | VersionRepositoryLink[];
  release?: string | VersionRepositoryLink[];
  commit?: string | VersionRepositoryLink[];
  sourceViewer?: boolean;
  sourceViewerPath?: string;
}

export interface VersionControlConfig {
  versions: VersionEntry[];
}
