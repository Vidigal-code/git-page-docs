// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { readServerSession } from "@/features/ask-ai/api/server-session";

const SERVER = { kind: "ready", url: "https://ai.example.com/v1", model: "default", tokenStorageKey: "my-jwt" } as const;
const WITH_ENDPOINT = { ...SERVER, tokenEndpoint: "/api/token" };

afterEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
  vi.unstubAllGlobals();
});

describe("readServerSession", () => {
  it("leaves the session to the cookie when no token is configured, even with one in the storage", async () => {
    window.localStorage.setItem("git-page-docs:jwt-token", "stored");
    expect(await readServerSession({ kind: "ready", url: "https://ai.example.com/v1", model: "default" })).toEqual({ kind: "cookie" });
  });

  it("finds the token the login of the site stored, first in the tab", async () => {
    expect(await readServerSession(SERVER)).toBeNull();
    window.localStorage.setItem("my-jwt", "from-browser");
    expect(await readServerSession(SERVER)).toEqual({ kind: "token", token: "from-browser" });
    window.sessionStorage.setItem("my-jwt", "from-tab");
    expect(await readServerSession(SERVER)).toEqual({ kind: "token", token: "from-tab" });
  });

  it("asks the token endpoint with the cookies of the session and stores nothing", async () => {
    const request = vi.fn<typeof fetch>(async () => Response.json({ token: "fresh" }));
    vi.stubGlobal("fetch", request);
    expect(await readServerSession(WITH_ENDPOINT)).toEqual({ kind: "token", token: "fresh" });
    expect(request).toHaveBeenCalledWith("/api/token", expect.objectContaining({ credentials: "include", cache: "no-store" }));
    expect(window.localStorage.length + window.sessionStorage.length).toBe(0);
  });

  it("gives up on a token endpoint that does not answer", async () => {
    const request = vi.fn<typeof fetch>(async () => Response.json({ token: "fresh" }));
    vi.stubGlobal("fetch", request);
    await readServerSession(WITH_ENDPOINT);
    expect(request.mock.calls[0][1]?.signal).toBeInstanceOf(AbortSignal);
  });

  it.each([401, 403])("is signed out when the endpoint answers %i", async (status) => {
    vi.stubGlobal("fetch", async () => new Response(null, { status }));
    expect(await readServerSession(WITH_ENDPOINT)).toBeNull();
  });

  it("reports an endpoint that fails or answers something else", async () => {
    vi.stubGlobal("fetch", async () => new Response(null, { status: 500 }));
    await expect(readServerSession(WITH_ENDPOINT)).rejects.toMatchObject({ name: "LlmError", statusCode: 500 });
    vi.stubGlobal("fetch", async () => Response.json({ jwt: "x" }));
    await expect(readServerSession(WITH_ENDPOINT)).rejects.toMatchObject({ name: "LlmError" });
    vi.stubGlobal("fetch", async () => Promise.reject(new TypeError("Failed to fetch")));
    await expect(readServerSession(WITH_ENDPOINT)).rejects.toMatchObject({ name: "LlmError", statusCode: 0 });
  });
});
