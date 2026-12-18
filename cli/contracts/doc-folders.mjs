/**
 * Inside the folder of a language, the files of a version are kept apart by
 * what they are: Markdown pages, HTML pages, diagrams, programs, PDFs, audio, files to download, covers and links.
 */
export const DOC_FOLDERS = Object.freeze({
  md: "md",
  html: "html",
  mmd: "mmd",
  code: "code",
  pdf: "pdfs",
  audio: "audio",
  downloads: "downloads",
  home: "home",
  links: "links",
});

/** Folder of one language of one version, as the configuration files name it. */
export function versionLanguageFolder(versionId, language) {
  return `gitpagedocs/docs/versions/${versionId}/${language}`;
}

/** Path of one file of a version: `kind` is a key of `DOC_FOLDERS`. */
export function versionDocPath(versionId, language, kind, fileName) {
  return `${versionLanguageFolder(versionId, language)}/${DOC_FOLDERS[kind]}/${fileName}`;
}
