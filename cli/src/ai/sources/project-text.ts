import type { SourceDocument } from "@gitpagedocs/tools";
import { inParallel } from "../in-parallel";
import { type LocalProject, localSources } from "./local";
import type { SourceFile } from "./source-file";

/** The most text a question is compared with: with more, it would take minutes and the memory of the process. */
const MAX_PROJECT_BYTES = 50_000_000;
const READS_AT_ONCE = 32;

export interface ProjectText {
  documents: SourceDocument[];
  /** What the person should know about how the project was read. */
  notices: string[];
}

/** The first files, as many as fit in `maxBytes` together. */
function firstWithin(maxBytes: number, files: readonly SourceFile[]): readonly SourceFile[] {
  let bytes = 0;
  const end = files.findIndex(({ size = 0 }) => {
    bytes += size;
    return bytes > maxBytes;
  });
  return end < 0 ? files : files.slice(0, end);
}

/** The text of the files of the project a documentation is written from, to answer a question with. */
export async function readProjectText(project: LocalProject, maxBytes = MAX_PROJECT_BYTES): Promise<ProjectText> {
  const files = await localSources(".", project);
  const read = firstWithin(maxBytes, files);
  const documents = await inParallel(read, READS_AT_ONCE, async (file) => ({ path: file.name, content: await file.read() }));
  const isPart = read.length < files.length;
  return { documents, notices: isPart ? [`Only ${read.length} of the ${files.length} files of the project were read: it holds more text than a question can be compared with. Run the command in one of its folders to ask about the others.`] : [] };
}
