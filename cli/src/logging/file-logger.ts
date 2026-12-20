import { appendFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { NullSink, createLogger, redactFields, redactSecrets, type SessionSecret } from "@gitpagedocs/tools";
import type { LogFields, LogLevel, LogSink, Logger } from "@gitpagedocs/tools/ports";
import type { LoggingSettings } from "../config/model";

const LOG_FILE_PREFIX = "gitpagedocs-";
const LOG_FILE_SUFFIX = ".log";
const DATE_LENGTH = "yyyy-mm-dd".length;

/** The secrets of this run. What they hold never reaches a log line or a message. */
export class SecretRegistry {
  private readonly secrets: SessionSecret[] = [];

  add(secret: SessionSecret): void {
    this.secrets.push(secret);
  }

  /** `text` without the value of any secret of the run. */
  redact(text: string): string {
    return redactSecrets(text, this.secrets.map((secret) => secret.reveal()));
  }

  /** Erases every secret; the run cannot use them afterwards. */
  destroyAll(): void {
    for (const secret of this.secrets.splice(0)) secret.destroy();
  }
}

interface FileSinkOptions {
  directory: string;
  secrets: SecretRegistry;
  now: () => Date;
  onFailure: (reason: string) => void;
}

/** Appends one line per record to the log file of the day. */
class FileSink implements LogSink {
  constructor(private readonly options: FileSinkOptions) {}

  write(level: LogLevel, message: string, fields: LogFields): void {
    const { directory, secrets, now } = this.options;
    const stamp = now().toISOString();
    const details = Object.keys(fields).length > 0 ? ` ${JSON.stringify(redactFields(fields as Record<string, unknown>))}` : "";
    const line = secrets.redact(`${stamp} ${level.toUpperCase()} ${message}${details}`);
    try {
      mkdirSync(directory, { recursive: true });
      appendFileSync(path.join(directory, `${LOG_FILE_PREFIX}${stamp.slice(0, DATE_LENGTH)}${LOG_FILE_SUFFIX}`), `${line}\n`, "utf-8");
    } catch (error) {
      // A log that cannot be written must not stop the command it describes.
      this.options.onFailure(`The log could not be written to ${directory}: ${(error as Error).message}`);
    }
  }
}

export interface RunLogOptions {
  /** The folder of the CLI: a relative log folder is inside it. */
  homeDir: string;
  secrets: SecretRegistry;
  now: () => Date;
  /** Told once in a run, when the log cannot be written; the command goes on without it. */
  onFailure: (reason: string) => void;
}

/** The log of a run. Each part of a command asks for its logger with the settings of the configuration as it is then. */
export class RunLog {
  private failureTold = false;

  constructor(private readonly options: RunLogOptions) {}

  /** A file of the log folder when logging is on, nothing otherwise. */
  logger({ enabled, level, outputDir }: LoggingSettings): Logger {
    if (!enabled) return createLogger({ sink: new NullSink() });
    const { homeDir, secrets, now } = this.options;
    const onFailure = (reason: string): void => this.tellOnce(reason);
    return createLogger({ level, sink: new FileSink({ directory: path.resolve(homeDir, outputDir), secrets, now, onFailure }) });
  }

  private tellOnce(reason: string): void {
    if (this.failureTold) return;
    this.failureTold = true;
    this.options.onFailure(reason);
  }
}
