/** How long after a letter the next one is still of the same burst, which is undone at once, in milliseconds. */
const BURST_MS = 900;
const NOT_TYPED = { at: Number.NEGATIVE_INFINITY, how: "" };

/** The moments of a writing that are gone back to, and forth to again. */
export class WritingHistory<Moment> {
  private readonly past: Moment[] = [];
  private readonly future: Moment[] = [];
  private lastTyped = NOT_TYPED;

  get canUndo(): boolean {
    return this.past.length > 0;
  }

  get canRedo(): boolean {
    return this.future.length > 0;
  }

  /** Keeps how everything is before it changes. */
  keep(moment: Moment): void {
    this.past.push(moment);
    this.future.length = 0;
    this.lastTyped = NOT_TYPED;
  }

  /** Keeps how everything is before a letter comes, unless the letter goes on with the ones that came right before it, the same way. */
  keepBeforeLetter(now: () => Moment, letter: Readonly<{ at: number; how: string }>): void {
    const isOfBurst = this.lastTyped.how === letter.how && letter.at - this.lastTyped.at < BURST_MS;
    if (!isOfBurst) this.keep(now());
    this.lastTyped = letter;
  }

  /** The moment before the last change; undefined when there is none. The one there is now is kept to go forth to. */
  back(now: () => Moment): Moment | undefined {
    return this.take(this.past, this.future, now);
  }

  /** The moment that was gone back from last; undefined when there is none. */
  forth(now: () => Moment): Moment | undefined {
    return this.take(this.future, this.past, now);
  }

  private take(from: Moment[], to: Moment[], now: () => Moment): Moment | undefined {
    const moment = from.pop();
    if (moment === undefined) return undefined;
    to.push(now());
    this.lastTyped = NOT_TYPED;
    return moment;
  }
}
