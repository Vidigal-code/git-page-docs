type PathReader<T> = (path: string) => Promise<T>;

/** Each reader shares in-flight and completed reads only within its own load. */
export function readingOnce<T>(read: PathReader<T>): PathReader<T> {
  const reads = new Map<string, Promise<T>>();
  return (path) => {
    const existing = reads.get(path);
    if (existing !== undefined) return existing;
    const pending = read(path);
    reads.set(path, pending);
    return pending;
  };
}
