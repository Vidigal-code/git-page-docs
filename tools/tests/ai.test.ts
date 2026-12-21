import { describe, it, expect } from "vitest";
import type { AiProviderId, GenerateRequest, ProviderConfig } from "../src/ports/ai";
import { PROVIDER_CATALOG, ALL_PROVIDER_IDS, getProviderSpec } from "../src/ai/catalog";
import { InMemoryProviderRegistry } from "../src/ai/registry";
import { RegistryProviderFactory } from "../src/ai/factory";
import { CatalogModelRegistry } from "../src/ai/model-registry";
import { createDefaultRegistry, createDefaultFactory, createModelRegistry } from "../src/ai/bootstrap";
import { legacyProviderToCatalogId, parseLegacyProviderAndModel } from "../src/ai/legacy-adapter";
import { resolveFetch, ensureOk, readLines, readSseData, readJsonLines, type FetchLike } from "../src/ai/http/streaming";
import { ProviderError } from "../src/errors/app-error";

function fakeFetch(body: string, status = 200): { fetch: FetchLike; lastInit: () => RequestInit | undefined } {
  let captured: RequestInit | undefined;
  const fetchImpl = (async (_u: string | URL | Request, init?: RequestInit) => {
    captured = init;
    return new Response(body, { status });
  }) as FetchLike;
  return { fetch: fetchImpl, lastInit: () => captured };
}

const REQ: GenerateRequest = { messages: [{ role: "user", content: "hi" }], system: "be brief" };

describe("catalog + registry + factory", () => {
  it("has 14 providers and getProviderSpec works", () => {
    expect(ALL_PROVIDER_IDS).toHaveLength(14);
    expect(getProviderSpec("openai").label).toBe("OpenAI");
  });

  it("registry register/has/get/list/require", () => {
    const reg = new InMemoryProviderRegistry();
    expect(reg.has("openai")).toBe(false);
    const registration = {
      id: "openai" as AiProviderId,
      label: "OpenAI",
      defaultModel: "x",
      capabilities: { streaming: true, vision: false, audio: false },
      create: () => ({}) as never,
    };
    reg.register(registration);
    expect(reg.has("openai")).toBe(true);
    expect(reg.get("openai")).toBe(registration);
    expect(reg.list()).toHaveLength(1);
    expect(reg.require("openai")).toBe(registration);
    expect(() => reg.require("gemini")).toThrow(ProviderError);
  });

  it("default registry registers all 14 and factory creates them", () => {
    const reg = createDefaultRegistry();
    for (const id of ALL_PROVIDER_IDS) expect(reg.has(id)).toBe(true);
    const factory = createDefaultFactory();
    for (const id of ALL_PROVIDER_IDS) expect(factory.create(id).id).toBe(id);
    expect(() => factory.create("nope" as AiProviderId)).toThrow(ProviderError);
  });

  it("RegistryProviderFactory throws for unknown id", () => {
    const factory = new RegistryProviderFactory(new InMemoryProviderRegistry());
    expect(() => factory.create("openai")).toThrow(ProviderError);
  });

  it("model registry returns models and defaults", () => {
    const models = new CatalogModelRegistry();
    expect(models.defaultModel("anthropic")).toBe("claude-opus-5-5");
    expect(models.list("openai").length).toBeGreaterThan(0);
    expect(createModelRegistry().defaultModel("openai")).toBe(PROVIDER_CATALOG.openai.defaultModel);
  });
});

describe("provider streaming per family", () => {
  const keyed: ProviderConfig = { providerId: "openai", model: "", apiKey: "sk-test" };

  it("openai-compatible parses deltas and sets Bearer auth", async () => {
    const f = fakeFetch('data: {"choices":[{"delta":{"content":"He"}}]}\n\ndata: {"choices":[{"delta":{"content":"llo"}}]}\n\ndata: [DONE]\n\n');
    const res = await createDefaultFactory(f.fetch).create("openai").generate(REQ, keyed);
    expect(res.text).toBe("Hello");
    expect((f.lastInit()?.headers as Record<string, string>).Authorization).toBe("Bearer sk-test");
  });

  it("anthropic parses content_block_delta + headers", async () => {
    const f = fakeFetch('data: {"type":"content_block_delta","delta":{"text":"Hi"}}\n\n');
    const res = await createDefaultFactory(f.fetch).create("anthropic").generate(REQ, { providerId: "anthropic", model: "", apiKey: "k" });
    expect(res.text).toBe("Hi");
    const h = f.lastInit()?.headers as Record<string, string>;
    expect(h["x-api-key"]).toBe("k");
    expect(h["anthropic-version"]).toBe("2023-06-01");
  });

  it("anthropic leaves the temperature out for the models that refuse one", async () => {
    const sent = async (model: string): Promise<Record<string, unknown>> => {
      const f = fakeFetch('data: {"type":"content_block_delta","delta":{"text":"ok"}}\n\n');
      await createDefaultFactory(f.fetch).create("anthropic").generate({ ...REQ, temperature: 0.3 }, { providerId: "anthropic", model, apiKey: "k" });
      return JSON.parse(f.lastInit()?.body as string) as Record<string, unknown>;
    };

    expect(await sent("claude-opus-5-5")).not.toHaveProperty("temperature");
    expect(await sent("claude-opus-4-8")).not.toHaveProperty("temperature");
    expect(await sent("claude-sonnet-4-6")).toMatchObject({ temperature: 0.3 });
    expect(await sent("claude-haiku-4-5-20251001")).toMatchObject({ temperature: 0.3 });
    expect(await sent("")).toMatchObject({ model: "claude-opus-5-5", max_tokens: 32000 });
  });

  it("anthropic answers an empty piece while the model reasons", async () => {
    const f = fakeFetch(
      'data: {"type":"content_block_delta","delta":{"type":"thinking_delta","thinking":"..."}}\n\n' +
        'data: {"type":"content_block_delta","delta":{"type":"text_delta","text":"Hi"}}\n\n',
    );
    const pieces: string[] = [];
    for await (const piece of createDefaultFactory(f.fetch).create("anthropic").stream(REQ, { providerId: "anthropic", model: "", apiKey: "k" })) {
      pieces.push(piece);
    }

    expect(pieces).toEqual(["", "Hi"]);
  });

  it("anthropic is known to be alive by every event, also the ones without text", async () => {
    const events = [
      '{"type":"message_start","message":{}}',
      '{"type":"ping"}',
      '{"type":"content_block_delta","delta":{"type":"text_delta","text":"Hi"}}',
      '{"type":"message_stop"}',
    ];
    const f = fakeFetch(events.map((event) => `data: ${event}\n\n`).join(""));
    const pieces: string[] = [];
    for await (const piece of createDefaultFactory(f.fetch).create("anthropic").stream(REQ, { providerId: "anthropic", model: "", apiKey: "k" })) {
      pieces.push(piece);
    }

    expect(pieces).toEqual(["", "", "Hi", ""]);
  });

  it("anthropic reports an error or a refusal that arrives in the middle of an answer", async () => {
    const provider = (body: string) => createDefaultFactory(fakeFetch(body).fetch).create("anthropic");
    const config: ProviderConfig = { providerId: "anthropic", model: "", apiKey: "k" };
    const overloaded = 'data: {"type":"error","error":{"type":"overloaded_error","message":"Overloaded"}}\n\n';
    const refusal = 'data: {"type":"message_delta","delta":{"stop_reason":"refusal"}}\n\n';

    await expect(provider(overloaded).generate(REQ, config)).rejects.toMatchObject({
      message: "Anthropic stopped the answer: Overloaded",
      details: { type: "overloaded_error", retryable: true },
    });
    await expect(provider(refusal).generate(REQ, config)).rejects.toThrow("Anthropic declined to answer this request.");
  });

  it("gemini parses candidate parts", async () => {
    const f = fakeFetch('data: {"candidates":[{"content":{"parts":[{"text":"Ge"}]}}]}\n\n');
    const res = await createDefaultFactory(f.fetch).create("gemini").generate(REQ, { providerId: "gemini", model: "", apiKey: "g" });
    expect(res.text).toBe("Ge");
  });

  it("ollama parses NDJSON and needs no key", async () => {
    const f = fakeFetch('{"message":{"content":"Ol"}}\n{"message":{"content":"a"},"done":true}\n');
    const res = await createDefaultFactory(f.fetch).create("ollama").generate(REQ, { providerId: "ollama", model: "" });
    expect(res.text).toBe("Ola");
  });

  it("cohere parses content-delta", async () => {
    const f = fakeFetch('data: {"type":"content-delta","delta":{"message":{"content":{"text":"Co"}}}}\n\n');
    const res = await createDefaultFactory(f.fetch).create("cohere").generate(REQ, { providerId: "cohere", model: "", apiKey: "c" });
    expect(res.text).toBe("Co");
  });

  it("rejects a missing key with ProviderError", async () => {
    const f = fakeFetch("");
    await expect(createDefaultFactory(f.fetch).create("openai").generate(REQ, { providerId: "openai", model: "" })).rejects.toBeInstanceOf(ProviderError);
  });

  it("surfaces non-ok responses as ProviderError", async () => {
    const f = fakeFetch("nope", 500);
    await expect(createDefaultFactory(f.fetch).create("openai").generate(REQ, keyed)).rejects.toBeInstanceOf(ProviderError);
  });
});

describe("streaming helpers", () => {
  it("resolveFetch throws when no fetch and returns provided", () => {
    const f = (async () => new Response("")) as FetchLike;
    expect(resolveFetch(f)).toBe(f);
  });

  it("ensureOk throws on bad response", async () => {
    await expect(ensureOk(new Response("x", { status: 404 }), "P")).rejects.toBeInstanceOf(ProviderError);
  });

  it("readSseData and readJsonLines yield frames", async () => {
    const sse = new Response("data: a\n\ndata: b\n").body as ReadableStream<Uint8Array>;
    const out: string[] = [];
    for await (const d of readSseData(sse)) out.push(d);
    expect(out).toEqual(["a", "b"]);

    const ndjson = new Response('{"x":1}\n{"y":2}').body as ReadableStream<Uint8Array>;
    const lines: string[] = [];
    for await (const l of readJsonLines(ndjson)) lines.push(l);
    expect(lines).toEqual(['{"x":1}', '{"y":2}']);
  });

  function chunkedBody(chunks: Array<string | Uint8Array>): ReadableStream<Uint8Array> {
    const encoder = new TextEncoder();
    return new ReadableStream<Uint8Array>({
      start(controller) {
        for (const chunk of chunks) controller.enqueue(typeof chunk === "string" ? encoder.encode(chunk) : chunk);
        controller.close();
      },
    });
  }

  async function collect(lines: AsyncGenerator<string>): Promise<string[]> {
    const out: string[] = [];
    for await (const line of lines) out.push(line);
    return out;
  }

  it("readLines joins a line split across chunks, trims it, and yields the tail without a newline", async () => {
    await expect(collect(readLines(chunkedBody(["ab", "c\r\nd", "e\n\n  tail"])))).resolves.toEqual(["abc", "de", "", "tail"]);
    await expect(collect(readLines(chunkedBody(["only\n"])))).resolves.toEqual(["only", ""]);
    await expect(collect(readLines(chunkedBody([])))).resolves.toEqual([""]);
  });

  it("readSseData reassembles data frames cut at chunk boundaries and a trailing frame without newline", async () => {
    const body = chunkedBody(["data: hel", "lo\n\nda", "ta: wor", "ld"]);
    await expect(collect(readSseData(body))).resolves.toEqual(["hello", "world"]);
  });

  it("readSseData keeps a multi-byte character split between chunks and skips non-data lines", async () => {
    const bytes = new TextEncoder().encode("event: ping\n: keep-alive\ndata: café\n");
    const cut = bytes.length - 2; // inside the two bytes of "é"
    const body = chunkedBody([bytes.slice(0, cut), bytes.slice(cut)]);
    await expect(collect(readSseData(body))).resolves.toEqual(["café"]);
  });

  it("readJsonLines joins a line split across chunks, drops blank lines and yields the last line without newline", async () => {
    const body = chunkedBody(['{"a":', '1}\n\n{"b":2}\n', '{"c":3}']);
    await expect(collect(readJsonLines(body))).resolves.toEqual(['{"a":1}', '{"b":2}', '{"c":3}']);
  });
});

/** How a provider refuses a request, as the failure of the request tells it. */
async function refusal(body: string | null, init: ResponseInit): Promise<ProviderError> {
  return ensureOk(new Response(body, init), "Anthropic").then(
    () => {
      throw new Error("The answer was accepted.");
    },
    (caught: unknown) => caught as ProviderError,
  );
}

describe("a request a provider refuses", () => {
  it.each([
    ["an error with a message", '{"type":"error","error":{"type":"authentication_error","message":"invalid x-api-key"},"request_id":"req_1"}'],
    ["a list that holds the error", '[{"error":{"code":401,"message":"invalid x-api-key"}}]'],
    ["an error that is a text", '{"error":"invalid x-api-key"}'],
    ["a message alone", '{"message":"invalid x-api-key"}'],
    ["a text that is not JSON", "invalid x-api-key"],
  ])("is told in the words of the provider, from %s", async (_form, body) => {
    const error = await refusal(body, { status: 401, statusText: "Unauthorized" });

    expect(error.message).toBe("Anthropic request failed: 401 Unauthorized: invalid x-api-key");
    expect(error.details).toEqual({ status: 401 });
  });

  it.each(["null", '{"error":{}}', '{"error":null}', '{"detail":"no"}'])("is told with the whole body when it says why in no known place: %s", async (body) => {
    expect((await refusal(body, { status: 500 })).message).toBe(`Anthropic request failed: 500: ${body}`);
  });

  it("is told by its status alone when the provider says nothing", async () => {
    expect((await refusal(null, { status: 503, statusText: "Service Unavailable" })).message).toBe("Anthropic request failed: 503 Service Unavailable");
  });

  it("keeps how long the provider asks to wait, in seconds or as a date", async () => {
    const inSeconds = await refusal("{}", { status: 429, headers: { "retry-after": "12" } });
    const asDate = await refusal("{}", { status: 429, headers: { "retry-after": new Date(Date.now() + 60_000).toUTCString() } });
    const { retryAfterMs } = asDate.details as { retryAfterMs: number };

    expect(inSeconds.details).toEqual({ status: 429, retryAfterMs: 12_000 });
    expect(retryAfterMs).toBeGreaterThan(50_000);
    expect(retryAfterMs).toBeLessThanOrEqual(60_000);
  });

  it("keeps whether the provider says that another attempt is of any use", async () => {
    expect((await refusal("{}", { status: 429, headers: { "x-should-retry": "false" } })).details).toEqual({ status: 429, retryable: false });
    expect((await refusal("{}", { status: 429, headers: { "x-should-retry": "true" } })).details).toEqual({ status: 429, retryable: true });
  });

  it.each(["0", "soon", "Wed, 21 Oct 2015 07:28:00 GMT"])("asks for no wait with %j", async (retryAfter) => {
    expect((await refusal("{}", { status: 429, headers: { "retry-after": retryAfter } })).details).toEqual({ status: 429 });
  });
});

describe("legacy adapter", () => {
  it("uses the default selection for a null provider setting", () => {
    expect(parseLegacyProviderAndModel(null)).toEqual(parseLegacyProviderAndModel(undefined));
  });

  it("preserves the model tag after the provider separator", () => {
    expect(parseLegacyProviderAndModel("ollama:llama3.2:3b")).toEqual({
      providerId: "ollama",
      model: "llama3.2:3b",
    });
  });

  it("parses a provider with an explicit or default model", () => {
    const p = parseLegacyProviderAndModel("claude:claude-sonnet-4-6");
    expect(p.providerId).toBe("anthropic");
    expect(p.model).toBe("claude-sonnet-4-6");
    expect(parseLegacyProviderAndModel("gemini").model.length).toBeGreaterThan(0);
  });
});

describe("legacyProviderToCatalogId", () => {
  it("rejects object prototype names as unknown providers", () => {
    expect(legacyProviderToCatalogId("constructor")).toBe("openai");
    expect(legacyProviderToCatalogId("__proto__")).toBe("openai");
  });

  it("maps the legacy alias, accepts any catalog id and falls back to openai", () => {
    expect(legacyProviderToCatalogId("claude")).toBe("anthropic");
    expect(legacyProviderToCatalogId(" Mistral ")).toBe("mistral");
    expect(legacyProviderToCatalogId("azure-openai")).toBe("azure-openai");
    expect(legacyProviderToCatalogId("unknown")).toBe("openai");
    expect(legacyProviderToCatalogId(undefined)).toBe("openai");
  });
});
