import { toErrorMessage } from "@gitpagedocs/tools/errors";
import type { SourceFile } from "../sources/source-file";
import { inParallel } from "../in-parallel";

/** How much of the sources one request carries. */
export interface ExcerptBudget {
  /** Characters of every file together. */
  total: number;
  /** Characters of one file; a longer file is cut. */
  perFile: number;
}

/** A slice of a file this small tells nothing: the file is left out instead. */
const SMALLEST_EXCERPT_CHARS = 500;
const FILES_READ_AT_ONCE = 6;
const CUT_NOTE = "[the file goes on: only its beginning is shown]";
const NUL = "\u0000";

/**
 * Reads each source once, however many pages need it. A source that cannot be
 * read, or that is not text after all, is left out and reported once.
 */
export class SourceReader {
  private readonly texts = new Map<string, Promise<string | undefined>>();

  constructor(private readonly notice: (text: string) => void) {}

  read(file: SourceFile): Promise<string | undefined> {
    const known = this.texts.get(file.name);
    if (known) return known;
    const text = file.read().then(
      (content) => {
        if (!content.includes(NUL)) return content;
        this.notice(`${file.name} is not text and was left out.`);
        return undefined;
      },
      (error: unknown) => {
        this.notice(`${file.name} could not be read and was left out: ${toErrorMessage(error)}`);
        return undefined;
      },
    );
    this.texts.set(file.name, text);
    return text;
  }
}

/** The files that are read for a budget, judged by their sizes before any of them is opened. */
function candidates(files: readonly SourceFile[], { total, perFile }: ExcerptBudget): SourceFile[] {
  const chosen: SourceFile[] = [];
  let expected = 0;
  for (const file of files) {
    if (expected >= total) break;
    chosen.push(file);
    expected += Math.min(file.size ?? perFile, perFile);
  }
  return chosen;
}

/**
 * The content of the files, each under a line with its name, in the order
 * given, as much as the budget takes. A long file is cut and says so.
 */
export async function readExcerpts(files: readonly SourceFile[], budget: ExcerptBudget, reader: SourceReader): Promise<string> {
  const chosen = candidates(files, budget);
  const texts = await inParallel(chosen, FILES_READ_AT_ONCE, (file) => reader.read(file));
  const excerpts: string[] = [];
  let used = 0;
  for (const [index, text] of texts.entries()) {
    const room = Math.min(budget.perFile, budget.total - used);
    if (room < SMALLEST_EXCERPT_CHARS) break;
    if (text === undefined) continue;
    const shown = text.length > room ? `${text.slice(0, room)}\n${CUT_NOTE}` : text;
    excerpts.push(`===== ${chosen[index].name} =====\n${shown}`);
    used += shown.length;
  }
  return excerpts.join("\n\n");
}
