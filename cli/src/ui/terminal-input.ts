import readline from "node:readline";

/** One line at a time, as a person types them in a conversation. */
export interface LineInput {
  /** Shows the prompt and waits for the next line; nothing when the input ended. */
  next(): Promise<string | undefined>;
  /** Tells about Ctrl+C for as long as the conversation is open. */
  onInterrupt(listener: () => void): void;
  close(): void;
}

/** What reaches a command from a pipe or from the keyboard. */
export interface TerminalInput {
  /** The text piped into the command; empty when nothing was piped. */
  piped(): Promise<string>;
  /** Opens a conversation read line by line. */
  lines(): LineInput;
}

const PROMPT = "› ";

/** Lines read from the terminal. The prompt goes to the error output, so an answer that is piped stays clean. */
class TerminalLines implements LineInput {
  private readonly reader = readline.createInterface({ input: process.stdin, output: process.stderr, prompt: PROMPT });
  private readonly typed = this.reader[Symbol.asyncIterator]();
  private awaiting = false;
  private closed = false;

  async next(): Promise<string | undefined> {
    if (this.closed) return undefined;
    this.reader.prompt();
    this.awaiting = true;
    const { value, done } = await this.typed.next();
    this.awaiting = false;
    return done ? undefined : (value as string);
  }

  onInterrupt(listener: () => void): void {
    this.reader.on("SIGINT", () => {
      listener();
      // The line that was being typed is gone with Ctrl+C: the prompt is shown again for the next one.
      if (this.awaiting && !this.closed) this.reader.prompt();
    });
  }

  close(): void {
    this.closed = true;
    this.reader.close();
  }
}

async function readPiped(): Promise<string> {
  if (process.stdin.isTTY) return "";
  const chunks: Buffer[] = [];
  for await (const chunk of process.stdin) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk as string));
  return Buffer.concat(chunks).toString("utf-8").trim();
}

/** The keyboard and the pipe of this process. */
export const processInput: TerminalInput = {
  piped: readPiped,
  lines: () => new TerminalLines(),
};
