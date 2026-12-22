import type { ContentTypeId } from "../config-format/content-keys";

/** What tells a file is a JSON context, and in which shape. */
export const JSON_CONTEXT_FORMAT = "gitpagedocs-json-context";
export const JSON_CONTEXT_FORMAT_VERSION = 1;

export type JsonContextLinkKind = "link" | "image" | "video" | "audio" | "pdf" | "download";

/** An address a page names. */
export interface JsonContextLink {
  url: string;
  /** What the page calls it, when it calls it anything. */
  text?: string;
  kind: JsonContextLinkKind;
}

/** Why a file is listed without what it says. */
export type JsonContextOmission = "tooLong" | "unreadable";

/** A file a page shows besides its own: the source of a program, the diagram of a configuration. */
export interface JsonContextFile {
  path: string;
  text?: string;
  textOmitted?: JsonContextOmission;
}

export interface JsonContextMenu {
  /** The number the configuration gives the entry. */
  id?: number;
  title: string;
  type: ContentTypeId;
  /** The page the entry opens, when it opens one of the documentation. */
  pageId?: number;
  /** The address the entry opens, when it opens none of the pages. */
  url?: string;
  submenus?: JsonContextMenu[];
}

/** One content of a page made of several contents. */
export interface JsonContextBlock {
  type: string;
  pageId: number;
}

/** What a page plays or shows: a video, an audio or a PDF. */
export interface JsonContextMedia {
  /** The service that keeps it, or the format of its file. */
  kind: string;
  /** The address a reader opens for it. */
  url?: string;
  /** Its place in the project, when the documentation keeps the file. */
  file?: string;
}

export interface JsonContextPage {
  id: number;
  /** The kind of content; `composed` for a page made of the contents of other pages. */
  type: ContentTypeId | "composed";
  title?: string;
  description?: string;
  /** The address that opens the page in the site. */
  address: string;
  /** Its file, as the configuration names it. */
  file?: string;
  /** The address it shows, when it shows something kept elsewhere. */
  url?: string;
  media?: JsonContextMedia;
  /** What its file says. */
  text?: string;
  textOmitted?: JsonContextOmission;
  /** What its file holds, when the file is a configuration. */
  data?: unknown;
  files?: JsonContextFile[];
  blocks?: JsonContextBlock[];
  links?: JsonContextLink[];
  /** The settings of its own, besides the ones every page of the version shares. */
  settings?: Record<string, unknown>;
}

/** The settings a documentation is shown with. Nothing that opens a door is among them. */
export interface JsonContextConfiguration {
  /** What `site` of the configuration says. */
  site: Record<string, unknown>;
  /** What the version says for all its pages: the settings they share and the order of the kinds of content. */
  version: Record<string, unknown>;
}

/** A layout the project keeps: a theme the site can be shown in. */
export interface JsonContextLayout {
  id: string;
  name?: string;
  mode?: string;
  description?: string;
  colors?: Record<string, unknown>;
}

export interface JsonContextSite {
  name?: string;
  /** Where the site is published. */
  address?: string;
  projectLink?: string;
  defaultLanguage?: string;
  languages: string[];
  versions: string[];
}

/** A whole documentation in one language of one version. */
export interface JsonContextDocument {
  format: typeof JSON_CONTEXT_FORMAT;
  formatVersion: number;
  language: string;
  version: string;
  site?: JsonContextSite;
  configuration?: JsonContextConfiguration;
  layouts?: JsonContextLayout[];
  menus?: JsonContextMenu[];
  pages?: JsonContextPage[];
}
