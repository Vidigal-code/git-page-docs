import { describe, expect, it } from "vitest";
import { createDefaultFactory } from "../src/ai/bootstrap";
import type { FetchLike } from "../src/ai/http/streaming";

const API_KEY = "gemini-secret-key";
const SSE_BODY = 'data: {"candidates":[{"content":{"parts":[{"text":"ok"}]}}]}\n\n';

describe("Gemini authentication", () => {
  it("sends the API key in the x-goog-api-key header, never in the URL", async () => {
    const calls: Array<{ url: string; headers: Record<string, string> }> = [];
    const fetchImpl = (async (url: string | URL | Request, init?: RequestInit) => {
      calls.push({ url: String(url), headers: init?.headers as Record<string, string> });
      return new Response(SSE_BODY, { status: 200 });
    }) as FetchLike;

    await createDefaultFactory(fetchImpl)
      .create("gemini")
      .generate({ messages: [{ role: "user", content: "hi" }] }, { providerId: "gemini", model: "", apiKey: API_KEY });

    expect(calls).toHaveLength(1);
    expect(calls[0].url).not.toContain(API_KEY);
    expect(calls[0].url).toContain("alt=sse");
    expect(calls[0].headers["x-goog-api-key"]).toBe(API_KEY);
  });
});
