/** Where a command writes what it has to say. Results go to the standard output, notices to the error output. */
export interface Output {
  /** One line of a result. */
  line(text?: string): void;
  /** Text as it arrives, without a line break. */
  write(text: string): void;
  warn(text: string): void;
  error(text: string): void;
}

export class ConsoleOutput implements Output {
  line(text = ""): void {
    process.stdout.write(`${text}\n`);
  }

  write(text: string): void {
    process.stdout.write(text);
  }

  warn(text: string): void {
    process.stderr.write(`${text}\n`);
  }

  error(text: string): void {
    process.stderr.write(`${text}\n`);
  }
}

const BANNER = ["", "  Git Page Docs", "  by Vidigal-code", "  https://github.com/Vidigal-code/git-page-docs", ""];

export function printBanner(out: Output): void {
  for (const line of BANNER) out.line(line);
}
