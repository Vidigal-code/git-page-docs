/** Environment variables that mark a run nobody is watching. */
const AUTOMATION_FLAGS = ["CI", "GITHUB_ACTIONS"] as const;

export interface TerminalStreams {
  stdin: { isTTY?: boolean };
  stdout: { isTTY?: boolean };
}

/** True when a person is at a terminal and can answer a question. */
export function isTerminal(env: NodeJS.ProcessEnv, streams: TerminalStreams = process): boolean {
  if (AUTOMATION_FLAGS.some((flag) => env[flag] === "true")) return false;
  return Boolean(streams.stdin.isTTY && streams.stdout.isTTY);
}

const SPINNER_FRAMES = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"] as const;
const SPINNER_INTERVAL_MS = 80;
const CLEAR_LINE = "\r\x1b[K";
const MS_PER_SECOND = 1000;

/**
 * Shows that a step is running and for how long, on the error output so a
 * result that is piped stays clean. Where nobody watches it writes one line.
 */
export class Progress {
  private timer: ReturnType<typeof setInterval> | undefined;
  private frame = 0;
  private startedAt = 0;
  private label = "";

  constructor(private readonly stream: NodeJS.WriteStream = process.stderr) {}

  start(label: string): void {
    this.stop();
    this.label = label;
    this.startedAt = Date.now();
    if (!this.stream.isTTY) {
      this.stream.write(`${label}...\n`);
      return;
    }
    this.draw();
    this.timer = setInterval(() => this.draw(), SPINNER_INTERVAL_MS);
  }

  stop(): void {
    if (!this.timer) return;
    clearInterval(this.timer);
    this.timer = undefined;
    this.stream.write(CLEAR_LINE);
  }

  private draw(): void {
    const seconds = ((Date.now() - this.startedAt) / MS_PER_SECOND).toFixed(1);
    const glyph = SPINNER_FRAMES[this.frame % SPINNER_FRAMES.length];
    this.frame += 1;
    this.stream.write(`\r${glyph} ${this.label} ${seconds}s\x1b[K`);
  }
}
