/** The folder relative to the project, or why what was written cannot be used. */
export type ProjectFolder = { folder: string } | { problem: string };

export function resolveProjectFolder(input: unknown, root: string): ProjectFolder;
