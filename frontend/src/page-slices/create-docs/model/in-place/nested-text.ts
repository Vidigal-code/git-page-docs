/** How far in a line of a document what a text took out of it starts. A tab that was taken for spaces leaves the first letter of the two as what tells it. */
function skippedIn(written: string, taken: string): number {
  if (written.endsWith(taken)) return written.length - taken.length;
  const indent = (line: string): number => line.length - line.trimStart().length;
  return Math.max(0, indent(written) - indent(taken));
}

/** Where each line of a text starts in it. */
function lineStarts(text: string): number[] {
  const starts = [0];
  for (let at = text.indexOf("\n"); at >= 0; at = text.indexOf("\n", at + 1)) starts.push(at + 1);
  return starts;
}

/**
 * A text read out of the lines of a document, which knows where the document
 * writes each of them: what an item of a list or a quote says is read without
 * the marks its lines begin with.
 */
export class NestedText {
  private readonly starts: readonly number[];

  /** `origins` is where the document writes each line of `value`. */
  private constructor(readonly value: string, private readonly origins: readonly number[]) {
    this.starts = lineStarts(value);
  }

  /** The end of a document, from `start` on. */
  static from(document: string, start: number): NestedText {
    const value = document.slice(start);
    return new NestedText(value, lineStarts(value).map(at => start + at));
  }

  /** Where the document writes what is at a place of this text. */
  at(offset: number): number {
    let line = this.starts.length - 1;
    while (line > 0 && this.starts[line] > offset) line--;
    return this.origins[line] + offset - this.starts[line];
  }

  /** What was read out of the lines `raw`, which this text has at `from`: a text with a line for each of theirs. */
  inside(from: number, raw: string, value: string): NestedText {
    const written = raw.split("\n");
    let at = from;
    const origins = value.split("\n").map((line, position) => {
      const whole = written[position] ?? "";
      const origin = this.at(at) + skippedIn(whole, line);
      at += whole.length + 1;
      return origin;
    });
    return new NestedText(value, origins);
  }
}
