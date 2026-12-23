/**
 * Where the text a container shows is kept, for what edits that text to write
 * it back: a file that holds nothing else, or a configuration file that writes
 * it in its `source`.
 */
export interface SourceOrigin {
  path: string;
  kind: "file" | "inline";
}
