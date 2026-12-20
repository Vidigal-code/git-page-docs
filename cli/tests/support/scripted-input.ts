import type { LineInput, TerminalInput } from "../../src/ui/terminal-input";

/** Ctrl+C, pressed where a line was expected. */
export const CTRL_C = Symbol("Ctrl+C");

type Typed = string | typeof CTRL_C;

/**
 * Stands for the keyboard and the pipe of a command: gives the text that was
 * piped in and the lines a person types, one for each time a line is awaited.
 * When the lines run out the input ends, as it does when a terminal closes.
 */
export class ScriptedInput implements TerminalInput, LineInput {
  private readonly listeners: (() => void)[] = [];
  private readonly remaining: Typed[];
  private closed = false;

  constructor(private readonly script: { piped?: string; lines?: Typed[] } = {}) {
    this.remaining = [...(script.lines ?? [])];
  }

  async piped(): Promise<string> {
    return this.script.piped ?? "";
  }

  lines(): LineInput {
    return this;
  }

  async next(): Promise<string | undefined> {
    while (!this.closed) {
      const typed = this.remaining.shift();
      if (typed === undefined) return undefined;
      if (typed !== CTRL_C) return typed;
      this.interrupt();
    }
    return undefined;
  }

  onInterrupt(listener: () => void): void {
    this.listeners.push(listener);
  }

  close(): void {
    this.closed = true;
  }

  /** Ctrl+C, pressed at any moment: while a reply is being written, for one. */
  interrupt(): void {
    for (const listener of this.listeners) listener();
  }
}
