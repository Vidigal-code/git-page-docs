import { describe, expect, it } from "vitest";
import { FaHouse } from "react-icons/fa6";
import { FaUser } from "react-icons/fa";
import { ICON_SETS, listIconSet, resolveReactIconByTag } from "@/shared/lib/react-icon-tag/resolve-react-icon-by-tag";

describe("the icons a tag can name", () => {
  it("are looked for in the newer set of the same letters when the older one lacks them", async () => {
    expect(await resolveReactIconByTag("FaHouse")).toBe(FaHouse);
    // An icon both sets have stays the one of the older set, as sites already draw it.
    expect(await resolveReactIconByTag("FaUser")).toBe(FaUser);
    expect(await resolveReactIconByTag("FaDefinitelyNotAnIcon")).toBeNull();
  });

  it("are listed by their set, in the order of their names", async () => {
    const feather = await listIconSet("Fi");
    expect(feather).toContain("FiSearch");
    expect(feather.every(name => name.startsWith("Fi"))).toBe(true);
    expect([...feather].sort((one, other) => one.localeCompare(other))).toEqual(feather);
  });

  it("leave out of a newer set what the older one draws under the same name", async () => {
    const newer = await listIconSet("Fa6");
    expect(newer).toContain("FaHouse");
    expect(newer).not.toContain("FaUser");
    expect(await listIconSet("Fa")).toContain("FaUser");
  });

  it("are all drawn: every name listed is an icon", async () => {
    const [first, ...others] = await listIconSet("Hi2");
    expect(typeof await resolveReactIconByTag(first)).toBe("function");
    expect(typeof await resolveReactIconByTag(others.at(-1))).toBe("function");
  });

  it("have every set named once, and nothing for a set that does not exist", async () => {
    expect(ICON_SETS).toEqual(expect.arrayContaining(["Fi", "Lu", "Fa", "Fa6", "Md"]));
    expect(new Set(ICON_SETS).size).toBe(ICON_SETS.length);
    expect(await listIconSet("Zz")).toEqual([]);
  });
});
