/**
 * The folder relative to the project, or why what was written cannot be used.
 * `usesDefault` marks an answer that names no folder of its own: nothing, or
 * the project folder itself.
 */
export type ProjectFolder = { folder: string } | { problem: string; usesDefault?: true };

export function resolveProjectFolder(input: unknown, root: string): ProjectFolder;
