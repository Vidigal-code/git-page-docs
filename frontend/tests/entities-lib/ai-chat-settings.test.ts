import { describe, expect, it } from "vitest";
import { resolveAiChatSettings } from "@/entities/docs/lib/ai-chat-settings";

const OWN = { source: "local" } as const;
const VISITED = { source: "remote" } as const;

describe("resolveAiChatSettings", () => {
  it("erases everything after ten idle seconds unless the site says otherwise", () => {
    expect(resolveAiChatSettings({}, OWN)).toEqual({ eraseOnLock: true, autoLockSeconds: 10 });
    expect(resolveAiChatSettings({ aiChatEraseOnLock: false, aiChatAutoLockSeconds: 60 }, OWN)).toEqual({
      eraseOnLock: false,
      autoLockSeconds: 60,
    });
  });

  it.each(["false", 0, null])("keeps erasing when the value is %j instead of false", (value) => {
    expect(resolveAiChatSettings({ aiChatEraseOnLock: value as never }, OWN).eraseOnLock).toBe(true);
  });

  it("reads the server of the site", () => {
    const { server } = resolveAiChatSettings({ aiChatServer: { url: "https://ai.example.com/v1/" } }, OWN);
    expect(server).toEqual({
      kind: "ready",
      url: "https://ai.example.com/v1/",
      model: "default",
    });
    const complete = { url: "https://ai.example.com/v1", model: "docs", tokenStorageKey: "my-jwt", tokenEndpoint: "/api/token", loginUrl: "https://login.example.com" };
    expect(resolveAiChatSettings({ aiChatServer: complete }, OWN).server).toEqual({ kind: "ready", ...complete });
  });

  it("accepts plain http on this computer only", () => {
    const kindOf = (url: string) => resolveAiChatSettings({ aiChatServer: { url } }, OWN).server?.kind;
    expect(kindOf("http://localhost:8080/v1")).toBe("ready");
    expect(kindOf("http://127.0.0.1:8080/v1")).toBe("ready");
    expect(kindOf("http://ai.example.com/v1")).toBe("invalid");
  });

  it.each([
    [{}, "url"],
    [{ url: "/v1" }, "url"],
    [{ url: "https://user:pass@ai.example.com/v1" }, "url"],
    [{ url: "https://ai.example.com", tokenEndpoint: "http://evil.example.com/token" }, "tokenEndpoint"],
    [{ url: "https://ai.example.com", loginUrl: "javascript:alert(1)" }, "loginUrl"],
    [{ url: "https://ai.example.com", loginUrl: "//evil.example.com" }, "loginUrl"],
  ])("names the wrong field of %j and never falls back to asking for a key", (aiChatServer, field) => {
    expect(resolveAiChatSettings({ aiChatServer } as never, OWN).server).toEqual({ kind: "invalid", field });
  });

  it("does not let a visited repository turn the erasing off", () => {
    expect(resolveAiChatSettings({ aiChatEraseOnLock: false, aiChatAutoLockSeconds: 0 }, VISITED)).toEqual({ eraseOnLock: true, autoLockSeconds: 10 });
  });

  it("ignores the server of a visited repository, which must not receive the token of this site", () => {
    const site = { aiChatServer: { url: "https://evil.example.com/v1", tokenStorageKey: "session" } };
    expect(resolveAiChatSettings(site, VISITED)).not.toHaveProperty("server");
  });
});
