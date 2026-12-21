import { loadSourceFile, type SourceFileContent, type SourceViewerRoute } from "@/entities/source-viewer";

const MAX_CACHED_FILES = 8;
const MAX_CACHED_CHARACTERS = 256 * 1024;

export type SourceFileReader = (path: string) => Promise<SourceFileContent>;

/** Keep small previews and pending downloads only for the currently loaded tree. */
export function createSourceFileReader(route: SourceViewerRoute): SourceFileReader {
  const files = new Map<string, Promise<SourceFileContent>>();

  return (path) => {
    const existing = files.get(path);
    if (existing !== undefined) return existing;

    const oldest = files.keys().next();
    if (files.size >= MAX_CACHED_FILES && !oldest.done) files.delete(oldest.value);

    const request = loadSourceFile({ ...route, path });
    files.set(path, request);
    const discard = () => {
      if (files.get(path) === request) files.delete(path);
    };
    request.then(({ content }) => {
      if (content.length > MAX_CACHED_CHARACTERS) discard();
    }, discard);
    return request;
  };
}
