import { describe, expect, it, vi } from "vitest";

// A tiny stand-in for the Font Awesome 6 set proves longest-prefix matching
// ("Fa6" must win over "Fa") and the non-function export guard.
vi.mock("react-icons/fa6", () => ({ Fa6Probe: () => null, Fa6NotAComponent: "nope" }));
// A set whose loader fails must degrade to "no icon", not throw.
vi.mock("react-icons/wi", () => {
  throw new Error("icon set unavailable");
});
// A set that cannot be fetched the first time it is asked for, as when the connection drops, and can be the next time.
const flaky = vi.hoisted(() => ({ fetches: 0 }));
vi.mock("react-icons/cg", () => {
  flaky.fetches += 1;
  if (flaky.fetches === 1) throw new Error("icon set unavailable");
  return { CgProbe: () => null };
});

import { FiSearch } from "react-icons/fi";
import { resolveReactIconByTag } from "@/shared/lib/react-icon-tag/resolve-react-icon-by-tag";

describe("resolveReactIconByTag", () => {
  it("returns null for empty or blank tags", async () => {
    expect(await resolveReactIconByTag(undefined)).toBeNull();
    expect(await resolveReactIconByTag("")).toBeNull();
    expect(await resolveReactIconByTag("   ")).toBeNull();
  });

  it("returns null for a tag whose prefix is not a known icon set", async () => {
    expect(await resolveReactIconByTag("ZzUnknownIcon")).toBeNull();
    expect(await resolveReactIconByTag("search")).toBeNull();
  });

  it("lazily loads the matching set and returns the icon component", async () => {
    expect(await resolveReactIconByTag("FiSearch")).toBe(FiSearch);
    expect(await resolveReactIconByTag("  FiSearch  ")).toBe(FiSearch);
  });

  it("returns null for an icon missing from a known set", async () => {
    expect(await resolveReactIconByTag("FiDefinitelyNotAnIcon")).toBeNull();
  });

  it("prefers the longest prefix and rejects non-function exports", async () => {
    const icon = await resolveReactIconByTag("Fa6Probe");
    expect(typeof icon).toBe("function");
    expect(await resolveReactIconByTag("Fa6NotAComponent")).toBeNull();
  });

  it("degrades to null when the icon set fails to load", async () => {
    expect(await resolveReactIconByTag("WiDaySunny")).toBeNull();
  });

  it("asks again for a set that could not be fetched, and keeps what it then draws", async () => {
    expect(await resolveReactIconByTag("CgProbe")).toBeNull();

    const drawn = await resolveReactIconByTag("CgProbe");
    expect(typeof drawn).toBe("function");
    expect(await resolveReactIconByTag("CgProbe")).toBe(drawn);
    expect(flaky.fetches).toBe(2);
    // An icon the set does not have is none, and the set is not fetched again for it.
    expect(await resolveReactIconByTag("CgNoSuchIcon")).toBeNull();
    expect(flaky.fetches).toBe(2);
  });

  it("serves repeated lookups from the cache", async () => {
    const first = await resolveReactIconByTag("FiSearch");
    const second = await resolveReactIconByTag("FiSearch");
    expect(second).toBe(first);
    expect(await resolveReactIconByTag("ZzUnknownIcon")).toBeNull();
  });
});
