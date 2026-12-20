import type { SourceFile } from "../sources/source-file";

/** Files that say what a project is, in the order they matter to someone planning its documentation. */
const MAIN_FILE_NAMES: readonly RegExp[] = [
  /^readme(\.[a-z]+)?$/i,
  /^(package\.json|pyproject\.toml|cargo\.toml|go\.mod|composer\.json|pom\.xml|build\.gradle(\.kts)?|gemfile)$/i,
  /^(architecture|contributing)(\.[a-z]+)?$/i,
];

function foldersOf(file: SourceFile): string[] {
  return file.name.split("/").slice(0, -1);
}

function line(file: SourceFile): string {
  return file.size === undefined ? file.name : `${file.name} (${file.size} bytes)`;
}

/**
 * The list with every file inside `depth` or more folders counted under its
 * first `depth` folders instead of named.
 */
function listedTo(files: readonly SourceFile[], depth: number): string[] {
  const counts = new Map<string, number>();
  const lines: (string | { folder: string })[] = [];
  for (const file of files) {
    const folders = foldersOf(file);
    if (folders.length < depth) {
      lines.push(line(file));
      continue;
    }
    const folder = `${folders.slice(0, depth).join("/")}/`;
    if (!counts.has(folder)) lines.push({ folder });
    counts.set(folder, (counts.get(folder) ?? 0) + 1);
  }
  return lines.map((entry) => {
    if (typeof entry === "string") return entry;
    const count = counts.get(entry.folder) ?? 0;
    return `${entry.folder} (${count} ${count === 1 ? "file" : "files"})`;
  });
}

function cutTo(lines: readonly string[], maxChars: number): string {
  const kept: string[] = [];
  let used = 0;
  for (const text of lines) {
    const cost = text.length + (kept.length > 0 ? 1 : 0);
    if (used + cost > maxChars) break;
    kept.push(text);
    used += cost;
  }
  return [...kept, `(${lines.length - kept.length} more lines were left out)`].join("\n");
}

/**
 * What a project holds, one file per line with its size, so a model knows what
 * exists without reading it. A list that is too long names the deepest folders
 * with the number of files in them, then shallower ones, until it fits.
 */
export function renderInventory(files: readonly SourceFile[], maxChars: number): string {
  const whole = files.map(line).join("\n");
  if (whole.length <= maxChars) return whole;
  const deepest = files.reduce((depth, file) => Math.max(depth, foldersOf(file).length), 0);
  for (let depth = deepest; depth >= 1; depth -= 1) {
    const listed = listedTo(files, depth).join("\n");
    if (listed.length <= maxChars) return listed;
  }
  return cutTo(listedTo(files, 1), maxChars);
}

/** The files that introduce a project, the ones nearest to its root first. */
export function mainFiles(files: readonly SourceFile[], count: number): SourceFile[] {
  const ranked = files.flatMap((file) => {
    const fileName = file.name.split("/").at(-1) ?? "";
    const rank = MAIN_FILE_NAMES.findIndex((pattern) => pattern.test(fileName));
    return rank === -1 ? [] : [{ file, rank, depth: foldersOf(file).length }];
  });
  ranked.sort((first, second) => first.depth - second.depth || first.rank - second.rank);
  return ranked.slice(0, count).map(({ file }) => file);
}
