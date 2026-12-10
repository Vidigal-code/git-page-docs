import type { CodeLanguage, CodeRunnerConfig } from "@/entities/docs";

/** Time one run may take when the route does not say. */
export const DEFAULT_RUN_TIMEOUT_MS = 10_000;
const MIN_RUN_TIMEOUT_MS = 1000;
const MAX_RUN_TIMEOUT_MS = 60_000;
/** Most the page keeps of what a program prints; a program that prints more is ended. */
export const MAX_OUTPUT_CHARACTERS = 100_000;

export interface CodeRunRequest {
  language: CodeLanguage;
  source: string;
  input: string;
  fileName: string;
}

export interface CodeRunResult {
  stdout: string;
  stderr: string;
  /** Null when the program was ended before it finished. */
  exitCode: number | null;
  timedOut: boolean;
}

/** Runs one program; the signal is how the reader stops it. */
export type CodeRunner = (request: CodeRunRequest, signal: AbortSignal) => Promise<CodeRunResult>;

export type CodeRunFailure = "network" | "status" | "response" | "stopped";

/** A run that did not produce a result, and why. */
export class CodeRunError extends Error {
  override readonly name = "CodeRunError";

  constructor(readonly reason: CodeRunFailure, readonly status?: number) {
    super(["The program was not run:", reason, status].filter((part) => part !== undefined).join(" "));
  }
}

export type RunnerPlan =
  | { kind: "browser"; timeoutMs: number }
  | { kind: "remote"; url: string; timeoutMs: number }
  /** The configured address cannot be used. */
  | { kind: "invalid"; url: string }
  | { kind: "none" };

const LOCAL_HOSTS: ReadonlySet<string> = new Set(["localhost", "127.0.0.1", "[::1]"]);

/** A run service is reached over HTTPS; plain HTTP only on the machine of the reader. */
function isSafeServiceUrl(url: string): boolean {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return false;
  }
  return parsed.protocol === "https:" || (parsed.protocol === "http:" && LOCAL_HOSTS.has(parsed.hostname));
}

function timeoutOf(config: CodeRunnerConfig | undefined): number {
  const wanted = config?.timeoutMs;
  if (typeof wanted !== "number" || !Number.isFinite(wanted)) return DEFAULT_RUN_TIMEOUT_MS;
  return Math.min(MAX_RUN_TIMEOUT_MS, Math.max(MIN_RUN_TIMEOUT_MS, wanted));
}

/** How a program of this language is run on this route: by a service, in the browser, or not at all. */
export function resolveRunnerPlan(language: CodeLanguage, config: CodeRunnerConfig | undefined): RunnerPlan {
  const url = config?.url?.trim();
  if (url) return isSafeServiceUrl(url) ? { kind: "remote", url, timeoutMs: timeoutOf(config) } : { kind: "invalid", url };
  return language === "javascript" ? { kind: "browser", timeoutMs: timeoutOf(config) } : { kind: "none" };
}

function clip(text: string): string {
  return text.length > MAX_OUTPUT_CHARACTERS ? text.slice(0, MAX_OUTPUT_CHARACTERS) : text;
}

const TIMED_OUT: CodeRunResult = { stdout: "", stderr: "", exitCode: null, timedOut: true };

/** Names of the languages in the request to the service, where they differ from the ones used here. */
const SERVICE_LANGUAGE: Partial<Record<CodeLanguage, string>> = { cpp: "c++" };

interface ServiceStage {
  stdout?: unknown;
  stderr?: unknown;
  code?: unknown;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function textOf(value: unknown): string {
  return typeof value === "string" ? value : "";
}

/** The answer of the service as a result; a program that does not compile shows what the compiler said. */
function resultOfAnswer(answer: unknown): CodeRunResult {
  if (!isRecord(answer) || !isRecord(answer.run)) throw new CodeRunError("response");
  const compile: ServiceStage | undefined = isRecord(answer.compile) ? answer.compile : undefined;
  const failedToCompile = typeof compile?.code === "number" && compile.code !== 0;
  const stage: ServiceStage = failedToCompile && compile ? compile : answer.run;
  return { stdout: clip(textOf(stage.stdout)), stderr: clip(textOf(stage.stderr)), exitCode: typeof stage.code === "number" ? stage.code : null, timedOut: false };
}

type Fetcher = (url: string, init?: RequestInit) => Promise<Response>;

/**
 * Runs programs on a service: it receives `{ language, version, files, stdin }`
 * and answers `{ run: { stdout, stderr, code }, compile? }`.
 */
export function createRemoteRunner(plan: { url: string; timeoutMs: number }, fetcher: Fetcher = fetch): CodeRunner {
  return async (request, signal) => {
    const timeout = AbortSignal.timeout(plan.timeoutMs);
    let response: Response;
    try {
      response = await fetcher(plan.url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language: SERVICE_LANGUAGE[request.language] ?? request.language,
          version: "*",
          files: [{ name: request.fileName, content: request.source }],
          stdin: request.input,
        }),
        signal: AbortSignal.any([signal, timeout]),
      });
    } catch {
      if (signal.aborted) throw new CodeRunError("stopped");
      if (timeout.aborted) return TIMED_OUT;
      throw new CodeRunError("network");
    }
    if (!response.ok) throw new CodeRunError("status", response.status);
    return resultOfAnswer(await response.json().catch(() => undefined));
  };
}

/** The part of a worker the runner uses. */
export interface WorkerLike {
  onmessage: ((event: { data: unknown }) => void) | null;
  onerror: ((event: { message?: string }) => void) | null;
  postMessage(message: unknown): void;
  terminate(): void;
}

type WorkerMessage = { type: "stdout" | "stderr"; text: string } | { type: "exit"; code: number };

function isWorkerMessage(data: unknown): data is WorkerMessage {
  if (!isRecord(data)) return false;
  if (data.type === "exit") return typeof data.code === "number";
  return (data.type === "stdout" || data.type === "stderr") && typeof data.text === "string";
}

/**
 * What the worker runs: the program gets `input` (all the text), `readLine()`
 * (one line at a time, null at the end) and a console that prints to the page.
 */
export const WORKER_SOURCE = String.raw`
const write = (type) => (...values) => postMessage({ type, text: values.map(show).join(" ") + "\n" });
const show = (value) => {
  if (typeof value === "string") return value;
  if (value instanceof Error) return value.stack || String(value);
  try { return typeof value === "object" && value !== null ? JSON.stringify(value) : String(value); } catch { return String(value); }
};
console.log = console.info = console.debug = write("stdout");
console.error = console.warn = write("stderr");
onmessage = async ({ data }) => {
  const lines = data.input.split("\n");
  let cursor = 0;
  const readLine = () => (cursor < lines.length ? lines[cursor++] : null);
  try {
    const AsyncFunction = (async () => {}).constructor;
    await new AsyncFunction("input", "readLine", data.source)(data.input, readLine);
    postMessage({ type: "exit", code: 0 });
  } catch (error) {
    console.error(error);
    postMessage({ type: "exit", code: 1 });
  }
};
`;

function createBrowserWorker(): WorkerLike {
  const url = URL.createObjectURL(new Blob([WORKER_SOURCE], { type: "text/javascript" }));
  const worker = new Worker(url);
  URL.revokeObjectURL(url);
  return worker as unknown as WorkerLike;
}

/** Runs JavaScript in a worker of the browser, apart from the page; the worker is ended after the time allowed. */
export function createWorkerRunner(plan: { timeoutMs: number }, createWorker: () => WorkerLike = createBrowserWorker): CodeRunner {
  return (request, signal) => new Promise<CodeRunResult>((resolve, reject) => {
    const worker = createWorker();
    const printed = { stdout: "", stderr: "" };
    const finish = (end: Pick<CodeRunResult, "exitCode" | "timedOut">) => {
      clearTimeout(timer);
      signal.removeEventListener("abort", stop);
      worker.terminate();
      resolve({ stdout: clip(printed.stdout), stderr: clip(printed.stderr), ...end });
    };
    const stop = () => {
      clearTimeout(timer);
      worker.terminate();
      reject(new CodeRunError("stopped"));
    };
    const timer = setTimeout(() => finish({ exitCode: null, timedOut: true }), plan.timeoutMs);
    signal.addEventListener("abort", stop, { once: true });
    worker.onmessage = ({ data }) => {
      if (!isWorkerMessage(data)) return;
      if (data.type === "exit") return finish({ exitCode: data.code, timedOut: false });
      printed[data.type] += data.text;
      // A program that prints without end is ended, with what fits.
      if (printed.stdout.length + printed.stderr.length > MAX_OUTPUT_CHARACTERS) finish({ exitCode: null, timedOut: false });
    };
    worker.onerror = (event) => {
      printed.stderr += `${event.message ?? "The program could not be loaded"}\n`;
      finish({ exitCode: 1, timedOut: false });
    };
    worker.postMessage({ source: request.source, input: request.input });
  });
}

/** The runner of a plan, or undefined when the program cannot be run on this route. */
export function createRunner(plan: RunnerPlan): CodeRunner | undefined {
  if (plan.kind === "remote") return createRemoteRunner(plan);
  return plan.kind === "browser" ? createWorkerRunner(plan) : undefined;
}
