export type DocFolderKind = "md" | "html" | "mmd" | "code" | "pdf" | "audio" | "downloads" | "home";
export declare const DOC_FOLDERS: Readonly<Record<DocFolderKind, string>>;
export declare function versionLanguageFolder(versionId: string, language: string): string;
export declare function versionDocPath(versionId: string, language: string, kind: DocFolderKind, fileName: string): string;
