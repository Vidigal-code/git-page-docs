import { afterEach, describe, expect, it, vi } from "vitest";
import type { WebStorageLike } from "@gitpagedocs/tools/cache/web";
import { aiStorage } from "@/shared/lib/ai-storage";
import { AiSecureStorage } from "@/shared/lib/ai-secure-storage";

function memoryStorage(): WebStorageLike & { dump(): Record<string, string> } {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => void map.set(key, value),
    removeItem: (key) => void map.delete(key),
    key: (index) => [...map.keys()][index] ?? null,
    get length() {
      return map.size;
    },
    dump: () => Object.fromEntries(map),
  };
}

afterEach(() => vi.unstubAllGlobals());

describe("aiStorage (provider choice)", () => {
  it("is inert without a window", () => {
    expect(typeof window).toBe("undefined");
    expect(() => aiStorage.saveProvider("openai")).not.toThrow();
    expect(aiStorage.getProvider()).toBeNull();
  });

  it("round-trips only the provider through localStorage in the browser", () => {
    const storage = memoryStorage();
    vi.stubGlobal("window", {});
    vi.stubGlobal("localStorage", storage);

    aiStorage.saveProvider("claude");
    expect(aiStorage.getProvider()).toBe("claude");
    expect(storage.dump()).toEqual({ gitpagedocs_ai_provider: "claude" });
  });

  it("remembers nothing, and does not fail, in a browser that refuses its store", () => {
    vi.stubGlobal("window", {});
    Object.defineProperty(globalThis, "localStorage", { configurable: true, get: () => { throw new DOMException("The operation is insecure.", "SecurityError"); } });

    try {
      expect(() => aiStorage.saveProvider("claude")).not.toThrow();
      expect(aiStorage.getProvider()).toBeNull();
      expect(() => aiStorage.clearProvider()).not.toThrow();
    } finally {
      Reflect.deleteProperty(globalThis, "localStorage");
    }
  });
});

describe("AiSecureStorage", () => {
  it("has no vault outside the browser and answers conservatively", async () => {
    const storage = new AiSecureStorage();
    expect(await storage.isInitialized()).toBe(false);
    expect(await storage.unlock("pw")).toBe(false);
    expect(await storage.getKey("pw", "openai")).toBeUndefined();
    await expect(storage.setPassword("pw")).resolves.toBeUndefined();
    await expect(storage.saveKey("pw", "openai", "sk")).resolves.toBeUndefined();
    expect(await storage.listSaved()).toEqual([]);
    await expect(storage.reset()).resolves.toBeUndefined();
  });

  it("keeps the vault in sessionStorage and erases the one earlier versions left in localStorage", async () => {
    const persistent = memoryStorage();
    const session = memoryStorage();
    persistent.setItem("gitpagedocs:vault", "legacy-encrypted-vault");
    persistent.setItem("gitpagedocs_ai_provider", "openai");
    vi.stubGlobal("window", { localStorage: persistent, sessionStorage: session });

    const storage = new AiSecureStorage();
    await storage.setPassword("hunter2");
    await storage.saveKey("hunter2", "openai", "sk-secret");

    expect(persistent.dump()).toEqual({ gitpagedocs_ai_provider: "openai" });
    expect(Object.keys(session.dump())).toEqual(["gitpagedocs:vault"]);
    expect(JSON.stringify(session.dump())).not.toContain("sk-secret");
    expect(await storage.getKey("hunter2", "openai")).toBe("sk-secret");
  }, 60_000);

  it("encrypts keys behind the local password in the injected storage", async () => {
    const backing = memoryStorage();
    const storage = new AiSecureStorage(backing);

    expect(await storage.isInitialized()).toBe(false);
    await storage.setPassword("hunter2");
    expect(await storage.isInitialized()).toBe(true);
    // A second call must not re-initialize (and wipe) an existing vault.
    await storage.setPassword("other");
    expect(await storage.unlock("other")).toBe(false);
    expect(await storage.unlock("hunter2")).toBe(true);

    await storage.saveKey("hunter2", "openai", "sk-secret");
    expect(await storage.getKey("hunter2", "openai")).toBe("sk-secret");
    expect(JSON.stringify(backing.dump())).not.toContain("sk-secret");

    expect(await storage.listSaved()).toEqual(["openai"]);

    await storage.reset();
    expect(await storage.isInitialized()).toBe(false);
    expect(backing).toHaveLength(0);
  }, 60_000);

  it("keeps everything that is saved at the same time, and nothing that a reset came after", async () => {
    const backing = memoryStorage();
    const storage = new AiSecureStorage(backing);
    await storage.setPassword("hunter2");
    await Promise.all([storage.saveKey("hunter2", "openai", "sk-1"), storage.saveKey("hunter2", "gemini", "sk-2")]);
    expect(await storage.listSaved()).toEqual(["openai", "gemini"]);

    const lateSave = storage.saveKey("hunter2", "claude", "sk-3");
    await Promise.all([lateSave, storage.reset()]);
    expect(backing).toHaveLength(0);
  }, 60_000);
});
