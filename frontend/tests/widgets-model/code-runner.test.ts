import { describe, expect, it, vi } from "vitest";
import { DEFAULT_RUN_TIMEOUT_MS } from "@/shared/config/constants";
import {
  CodeRunError,
  createRemoteRunner,
  createWorkerRunner,
  MAX_OUTPUT_CHARACTERS,
  resolveRunnerPlan,
  type WorkerLike,
} from "@/widgets/docs-shell/model/code-runner";

const request = { language: "python", source: "print(1)", input: "2 3", fileName: "sum.py" } as const;

function response(body: unknown, init: { ok?: boolean; status?: number } = {}): Response {
  return { ok: init.ok ?? true, status: init.status ?? 200, json: async () => body } as Response;
}

describe("resolveRunnerPlan", () => {
  it("runs JavaScript in the browser when no service is configured", () => {
    expect(resolveRunnerPlan("javascript", undefined)).toEqual({ kind: "browser", timeoutMs: DEFAULT_RUN_TIMEOUT_MS });
    expect(resolveRunnerPlan("java", undefined)).toEqual({ kind: "none" });
    expect(resolveRunnerPlan("typescript", {})).toEqual({ kind: "none" });
  });

  it("sends every language to the configured service, within the time allowed", () => {
    expect(resolveRunnerPlan("rust", { url: "https://run.example.com/api/v2/execute", timeoutMs: 3000 })).toEqual({ kind: "remote", url: "https://run.example.com/api/v2/execute", timeoutMs: 3000 });
    expect(resolveRunnerPlan("c", { url: "http://localhost:2000/execute" })).toMatchObject({ kind: "remote", timeoutMs: DEFAULT_RUN_TIMEOUT_MS });
    expect(resolveRunnerPlan("c", { url: "https://run.example.com", timeoutMs: 5 })).toMatchObject({ timeoutMs: 1000 });
    expect(resolveRunnerPlan("c", { url: "https://run.example.com", timeoutMs: 9_999_999 })).toMatchObject({ timeoutMs: 60_000 });
  });

  it("refuses an address that is not a safe one, and says so", () => {
    for (const url of ["http://run.example.com/execute", "javascript:alert(1)", "not a url", "ftp://run.example.com"]) {
      expect(resolveRunnerPlan("javascript", { url }), url).toEqual({ kind: "invalid", url });
    }
  });
});

describe("createRemoteRunner", () => {
  it("sends the program and its input, and returns what was printed", async () => {
    const fetcher = vi.fn(async () => response({ run: { stdout: "5\n", stderr: "", code: 0 } }));
    const run = createRemoteRunner({ url: "https://run.example.com/execute", timeoutMs: 1000 }, fetcher);

    await expect(run(request, new AbortController().signal)).resolves.toEqual({ stdout: "5\n", stderr: "", exitCode: 0, timedOut: false });

    const [url, init] = fetcher.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://run.example.com/execute");
    expect(init.method).toBe("POST");
    expect(JSON.parse(String(init.body))).toEqual({ language: "python", version: "*", files: [{ name: "sum.py", content: "print(1)" }], stdin: "2 3" });
  });

  it.each([["cpp", "c++"], ["csharp", "csharp"], ["typescript", "typescript"]] as const)("names %s as the service knows it", async (language, sent) => {
    const fetcher = vi.fn(async () => response({ run: { stdout: "", stderr: "", code: 0 } }));
    await createRemoteRunner({ url: "https://run.example.com", timeoutMs: 1000 }, fetcher)({ ...request, language }, new AbortController().signal);
    expect(JSON.parse(String((fetcher.mock.calls[0] as unknown as [string, RequestInit])[1].body)).language).toBe(sent);
  });

  it("shows what the compiler said when the program does not compile", async () => {
    const fetcher = async () => response({ compile: { stdout: "", stderr: "error: expected `;`", code: 1 }, run: { stdout: "", stderr: "", code: null } });
    const result = await createRemoteRunner({ url: "https://run.example.com", timeoutMs: 1000 }, fetcher)(request, new AbortController().signal);
    expect(result).toEqual({ stdout: "", stderr: "error: expected `;`", exitCode: 1, timedOut: false });
  });

  it("keeps the output within what the page shows", async () => {
    const fetcher = async () => response({ run: { stdout: "x".repeat(MAX_OUTPUT_CHARACTERS + 10), stderr: "", code: 0 } });
    const result = await createRemoteRunner({ url: "https://run.example.com", timeoutMs: 1000 }, fetcher)(request, new AbortController().signal);
    expect(result.stdout).toHaveLength(MAX_OUTPUT_CHARACTERS);
  });

  it("fails with the reason when the service refuses, answers something else or cannot be reached", async () => {
    const signal = new AbortController().signal;
    const refused = createRemoteRunner({ url: "https://run.example.com", timeoutMs: 1000 }, async () => response({}, { ok: false, status: 429 }));
    await expect(refused(request, signal)).rejects.toMatchObject({ name: "CodeRunError", reason: "status", status: 429 });
    const odd = createRemoteRunner({ url: "https://run.example.com", timeoutMs: 1000 }, async () => response({ hello: 1 }));
    await expect(odd(request, signal)).rejects.toMatchObject({ reason: "response" });
    const down = createRemoteRunner({ url: "https://run.example.com", timeoutMs: 1000 }, async () => { throw new TypeError("Failed to fetch"); });
    await expect(down(request, signal)).rejects.toBeInstanceOf(CodeRunError);
    await expect(down(request, signal)).rejects.toMatchObject({ reason: "network" });
  });

  it("stops waiting after the time allowed", async () => {
    vi.useFakeTimers();
    try {
      const fetcher = (_url: string, init?: RequestInit) => new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener("abort", () => reject(new DOMException("aborted", "AbortError")));
      });
      const pending = createRemoteRunner({ url: "https://run.example.com", timeoutMs: 1000 }, fetcher)(request, new AbortController().signal);
      const settled = expect(pending).resolves.toEqual({ stdout: "", stderr: "", exitCode: null, timedOut: true });
      await vi.advanceTimersByTimeAsync(1000);
      await settled;
    } finally {
      vi.useRealTimers();
    }
  });
});

class FakeWorker implements WorkerLike {
  onmessage: ((event: { data: unknown }) => void) | null = null;
  onerror: ((event: { message?: string }) => void) | null = null;
  posted: unknown[] = [];
  terminated = false;
  postMessage(message: unknown) { this.posted.push(message); }
  terminate() { this.terminated = true; }
  emit(data: unknown) { this.onmessage?.({ data }); }
}

describe("createWorkerRunner", () => {
  const js = { language: "javascript", source: "console.log(1)", input: "7", fileName: "a.js" } as const;

  it("gives the program and its input to a worker and gathers what it prints", async () => {
    const worker = new FakeWorker();
    const pending = createWorkerRunner({ timeoutMs: 1000 }, () => worker)(js, new AbortController().signal);
    expect(worker.posted).toEqual([{ source: "console.log(1)", input: "7" }]);
    worker.emit({ type: "stdout", text: "1\n" });
    worker.emit({ type: "stderr", text: "careful\n" });
    worker.emit({ type: "stdout", text: "2\n" });
    worker.emit({ type: "exit", code: 0 });
    await expect(pending).resolves.toEqual({ stdout: "1\n2\n", stderr: "careful\n", exitCode: 0, timedOut: false });
    expect(worker.terminated).toBe(true);
  });

  it("ends a program that never finishes", async () => {
    vi.useFakeTimers();
    try {
      const worker = new FakeWorker();
      const pending = createWorkerRunner({ timeoutMs: 1000 }, () => worker)(js, new AbortController().signal);
      worker.emit({ type: "stdout", text: "loop\n" });
      await vi.advanceTimersByTimeAsync(1000);
      await expect(pending).resolves.toEqual({ stdout: "loop\n", stderr: "", exitCode: null, timedOut: true });
      expect(worker.terminated).toBe(true);
    } finally {
      vi.useRealTimers();
    }
  });

  it("ends the program when the reader stops it, and when it prints without end", async () => {
    const stopped = new FakeWorker();
    const controller = new AbortController();
    const pending = createWorkerRunner({ timeoutMs: 1000 }, () => stopped)(js, controller.signal);
    controller.abort();
    await expect(pending).rejects.toMatchObject({ reason: "stopped" });
    expect(stopped.terminated).toBe(true);

    const noisy = new FakeWorker();
    const flood = createWorkerRunner({ timeoutMs: 1000 }, () => noisy)(js, new AbortController().signal);
    noisy.emit({ type: "stdout", text: "x".repeat(MAX_OUTPUT_CHARACTERS + 5) });
    const result = await flood;
    expect(result.stdout).toHaveLength(MAX_OUTPUT_CHARACTERS);
    expect(result.exitCode).toBeNull();
    expect(noisy.terminated).toBe(true);
  });

  it("reports a worker that fails to load the program", async () => {
    const worker = new FakeWorker();
    const pending = createWorkerRunner({ timeoutMs: 1000 }, () => worker)(js, new AbortController().signal);
    worker.onerror?.({ message: "SyntaxError: Unexpected token" });
    await expect(pending).resolves.toMatchObject({ stderr: "SyntaxError: Unexpected token\n", exitCode: 1 });
  });
});
