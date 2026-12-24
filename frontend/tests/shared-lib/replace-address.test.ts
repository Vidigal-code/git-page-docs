// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { replaceAddress } from "@/shared/lib/replace-address";

/** What the router keeps in an entry, to draw its page again when the reader comes back to it. */
const ROUTER_STATE = { router: true, tree: ["", {}] };

beforeEach(() => window.history.replaceState(ROUTER_STATE, "", "/docs?id=1"));
afterEach(() => { vi.restoreAllMocks(); window.history.replaceState(null, "", "/"); });

describe("replaceAddress", () => {
  it("changes the address without another step in the history", () => {
    const steps = window.history.length;
    replaceAddress("/docs?id=1&theme=night");

    expect(window.location.search).toBe("?id=1&theme=night");
    expect(window.history).toHaveLength(steps);
  });

  it("keeps what the router wrote in the entry while the router does not follow the history yet", () => {
    replaceAddress(new URL("/docs?id=2", window.location.href));

    expect(window.location.search).toBe("?id=2");
    expect(window.history.state).toEqual(ROUTER_STATE);
  });

  it("lets a router that follows the history know the address, which it would not from its own state", () => {
    const heard: string[] = [];
    const write = window.history.replaceState.bind(window.history);
    vi.spyOn(window.history, "replaceState").mockImplementation((state: { router?: boolean } | null, title, url) => {
      if (state?.router) return write(state, title, url);
      heard.push(String(url));
      write({ ...state, ...ROUTER_STATE }, title, url);
    });
    replaceAddress("/docs?id=3");

    expect(heard).toEqual(["/docs?id=3"]);
    expect(window.history.replaceState).toHaveBeenCalledOnce();
    expect(window.history.state).toEqual(ROUTER_STATE);
  });

  it("writes in an entry that has nothing kept", () => {
    window.history.replaceState(null, "", "/docs");
    replaceAddress("#heading");

    expect(window.location.hash).toBe("#heading");
    expect(window.history.state).toBeNull();
  });
});
