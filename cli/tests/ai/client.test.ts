import { NullSink, ProviderError, SessionSecret, createLogger } from "@gitpagedocs/tools";
import type { AIProvider, GenerateRequest, ProviderConfig } from "@gitpagedocs/tools/ports";
import { describe, expect, it } from "vitest";
import { AiClient, type AiClientOptions, type AiConnection } from "../../src/ai/client";
import type { AiRequestSettings } from "../../src/config/model";
import { SecretRegistry } from "../../src/logging/file-logger";
import { networkFailure } from "../support/fake-web";

const KEY = "sk-test-1234567890";
const SETTINGS: AiRequestSettings = { temperature: 0.3, maxRetries: 3, timeout: 5_000, contextChars: 120_000, concurrency: 3 };

interface Sent {
  request: GenerateRequest;
  config: ProviderConfig;
}

/** One attempt of the provider: the pieces it sends, or the error it fails with. */
type Attempt = string[] | Error | ((signal: AbortSignal | undefined) => AsyncGenerator<string>);

function providerOf(attempts: Attempt[]): { provider: AIProvider; sent: Sent[] } {
  const sent: Sent[] = [];
  const provider: AIProvider = {
    id: "anthropic",
    capabilities: { streaming: true, vision: false, audio: false },
    generate: () => Promise.reject(new Error("not used")),
    async *stream(request, config) {
      sent.push({ request, config });
      const attempt = attempts[sent.length - 1] ?? attempts.at(-1);
      if (attempt instanceof Error) throw attempt;
      if (typeof attempt === "function") yield* attempt(request.signal);
      else yield* attempt ?? [];
    },
  };
  return { provider, sent };
}

function clientOf(attempts: Attempt[], settings: Partial<AiRequestSettings> = {}, options: Partial<AiClientOptions> = {}): { client: AiClient; sent: Sent[]; waits: number[] } {
  const { provider, sent } = providerOf(attempts);
  const secrets = new SecretRegistry();
  const key = SessionSecret.seal(KEY);
  secrets.add(key);
  const connection: AiConnection = { providerId: "anthropic", model: "claude-opus-5-5", key };
  const waits: number[] = [];
  const client = new AiClient({
    connection,
    provider,
    settings: { ...SETTINGS, ...settings },
    logger: createLogger({ sink: new NullSink() }),
    secrets,
    sleep: async (milliseconds) => {
      waits.push(milliseconds);
    },
    ...options,
  });
  return { client, sent, waits };
}

function failure(status: number, message = "request failed"): ProviderError {
  return new ProviderError(message, { details: { status } });
}

const ASK = { messages: [{ role: "user" as const, content: "Document this." }], system: "You write documentation." };

describe("AiClient", () => {
  it("returns the whole answer and hands each piece on as it arrives", async () => {
    const { client, sent } = clientOf([["Hello", "", ", world"]]);
    const pieces: string[] = [];

    const answer = await client.complete({ ...ASK, onText: (text) => pieces.push(text) });

    expect(answer).toBe("Hello, world");
    expect(pieces).toEqual(["Hello", ", world"]);
    expect(sent[0].request).toMatchObject({ system: "You write documentation.", temperature: 0.3 });
    expect(sent[0].config).toMatchObject({ providerId: "anthropic", model: "claude-opus-5-5", apiKey: KEY });
  });

  it("sends a request again after a failure that passes, waiting longer each time", async () => {
    const { client, sent, waits } = clientOf([failure(529), failure(503), networkFailure("read ECONNRESET", "ECONNRESET"), ["Done"]]);

    expect(await client.complete(ASK)).toBe("Done");
    expect(sent).toHaveLength(4);
    expect(waits).toEqual([1_000, 2_000, 4_000]);
  });

  it("gives up after the configured number of retries", async () => {
    const { client, sent } = clientOf([failure(429)], { maxRetries: 2 });

    await expect(client.complete(ASK)).rejects.toThrow("request failed");
    expect(sent).toHaveLength(3);
  });

  it("waits at least as long as the provider asked before it sends the request again", async () => {
    const limited = (retryAfterMs: number): ProviderError => new ProviderError("rate limited", { details: { status: 429, retryAfterMs } });
    const { client, waits } = clientOf([limited(40_000), limited(500), ["Done"]]);

    expect(await client.complete(ASK)).toBe("Done");
    expect(waits).toEqual([40_000, 2_000]);
  });

  it.each([
    ["says it is of no use", { retryable: false }],
    ["asks for a wait nobody would sit through", { retryAfterMs: 3_600_000 }],
  ])("does not repeat a request when the provider %s", async (_which, advice) => {
    const { client, waits } = clientOf([new ProviderError("rate limited", { details: { status: 429, ...advice } })]);

    await expect(client.complete(ASK)).rejects.toThrow("rate limited");
    expect(waits).toEqual([]);
  });

  it("ends when it is stopped while it waits to be sent again", async () => {
    const { client, sent } = clientOf([failure(529)], {}, { sleep: undefined });
    const stopping = new AbortController();
    setTimeout(() => stopping.abort(), 20);

    await expect(client.complete({ ...ASK, signal: stopping.signal })).rejects.toMatchObject({ name: "AbortError" });
    expect(sent).toHaveLength(1);
  });

  it("does not repeat a request the provider refused for good", async () => {
    const { client, sent, waits } = clientOf([failure(401, "invalid x-api-key")]);

    await expect(client.complete(ASK)).rejects.toThrow("invalid x-api-key");
    expect(sent).toHaveLength(1);
    expect(waits).toEqual([]);
  });

  it("repeats a request the provider stopped for a passing reason in the middle of the answer", async () => {
    const stopped = new ProviderError("Anthropic stopped the answer: Overloaded", { details: { retryable: true } });
    const { client, sent } = clientOf([stopped, ["Done"]]);

    expect(await client.complete(ASK)).toBe("Done");
    expect(sent).toHaveLength(2);
  });

  it("stops sending a temperature to a model that refuses one, for the rest of the run", async () => {
    const { client, sent, waits } = clientOf([failure(400, "temperature is not supported with this model"), ["First"], ["Second"]]);

    expect(await client.complete(ASK)).toBe("First");
    expect(await client.complete(ASK)).toBe("Second");
    expect(sent.map(({ request }) => request.temperature)).toEqual([0.3, undefined, undefined]);
    expect(waits).toEqual([]);
  });

  it("gives up a request the provider leaves silent, and sends it again", async () => {
    const silent = async function* (signal: AbortSignal | undefined): AsyncGenerator<string> {
      await new Promise((_resolve, reject) => signal?.addEventListener("abort", () => reject(new Error("aborted"))));
      yield "never";
    };
    const { client, sent } = clientOf([silent, ["Awake"]], { timeout: 20 });

    expect(await client.complete(ASK)).toBe("Awake");
    expect(sent).toHaveLength(2);
  });

  it("says how long the provider stayed silent when every attempt was given up", async () => {
    const silent = async function* (signal: AbortSignal | undefined): AsyncGenerator<string> {
      await new Promise((_resolve, reject) => signal?.addEventListener("abort", () => reject(new Error("aborted"))));
      yield "never";
    };
    const { client } = clientOf([silent], { timeout: 20, maxRetries: 1 });

    await expect(client.complete(ASK)).rejects.toThrow("The provider sent nothing for 20 ms.");
  });

  it("does not write a second time an answer the person already saw part of", async () => {
    const cut = async function* (): AsyncGenerator<string> {
      yield "Half an ans";
      throw failure(529);
    };
    const { client, sent } = clientOf([cut, ["Whole answer"]]);
    const pieces: string[] = [];

    await expect(client.complete({ ...ASK, onText: (text) => pieces.push(text) })).rejects.toThrow("request failed");
    expect(sent).toHaveLength(1);
    expect(pieces).toEqual(["Half an ans"]);
  });

  it("never shows the key, even when the provider echoes it in an error", async () => {
    const { client } = clientOf([failure(401, `Incorrect API key provided: ${KEY}`)]);

    const error = await client.complete(ASK).then(
      () => new Error("The request did not fail."),
      (caught: unknown) => caught as Error,
    );

    expect(error.message).toBe("Incorrect API key provided: [redacted]");
    expect(JSON.stringify(error)).not.toContain(KEY);
  });
});
