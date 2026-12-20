/** The numbers of a version; what follows a "-" (a prerelease) is left out. */
function numbersOf(version: string): number[] {
  const [release] = version.replace(/^v/, "").split("-");
  return release.split(".").map((piece) => Number.parseInt(piece, 10) || 0);
}

/** Negative when `first` is older than `second`, positive when it is newer, zero when they are the same release. */
export function compareVersions(first: string, second: string): number {
  const left = numbersOf(first);
  const right = numbersOf(second);
  for (let index = 0; index < Math.max(left.length, right.length); index += 1) {
    const difference = (left[index] ?? 0) - (right[index] ?? 0);
    if (difference !== 0) return difference;
  }
  return 0;
}
