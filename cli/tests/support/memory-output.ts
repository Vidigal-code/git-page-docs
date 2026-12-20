import type { Output } from "../../src/ui/output";

/** Keeps what a command writes, to be read by a test. */
export class MemoryOutput implements Output {
  private readonly written: string[] = [];
  private readonly noticed: string[] = [];
  private readonly shown: string[] = [];

  line(text = ""): void {
    this.write(`${text}\n`);
  }

  write(text: string): void {
    this.written.push(text);
    this.shown.push(text);
  }

  warn(text: string): void {
    this.noticed.push(text);
    this.shown.push(`${text}\n`);
  }

  error(text: string): void {
    this.warn(text);
  }

  /** Everything written to the standard output. */
  get text(): string {
    return this.written.join("");
  }

  /** Everything written to the error output, one notice per line. */
  get notices(): string {
    return this.noticed.join("\n");
  }

  /** Both outputs in the order a terminal shows them. */
  get screen(): string {
    return this.shown.join("");
  }
}
