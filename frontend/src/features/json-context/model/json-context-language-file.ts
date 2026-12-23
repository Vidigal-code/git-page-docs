/** The JSON context of one language of a documentation. */
export interface JsonContextLanguageFile {
  language: string;
  /** The name of the language, as the reader reads it. */
  label: string;
  /** Where the file is fetched from, which a browser opens as the file itself. */
  address: string;
}

/** The files a documentation offers: the one of each language, of which there is at least one. */
export type JsonContextLanguageFiles = readonly [JsonContextLanguageFile, ...JsonContextLanguageFile[]];
