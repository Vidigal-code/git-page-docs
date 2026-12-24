import { describe, expect, it, vi } from "vitest";
import { setWhenRead } from "@/shared/lib/set-when-read";

describe("a value that is worked out when it is read", () => {
  it("is worked out by the first who reads it, once", () => {
    const work = vi.fn(() => "worked out");
    const record: Record<string, string> = { plain: "written" };
    setWhenRead(record, "later", work);
    expect(work).not.toHaveBeenCalled();
    expect(record.later).toBe("worked out");
    expect(record.later).toBe("worked out");
    expect(work).toHaveBeenCalledOnce();
  });

  it("is one of the values of the record as any other is", () => {
    const record: Record<string, string> = { plain: "written" };
    setWhenRead(record, "later", () => "worked out");
    expect(Object.keys(record)).toEqual(["plain", "later"]);
    expect({ ...record }).toEqual({ plain: "written", later: "worked out" });
    record.later = "written over";
    expect(record.later).toBe("written over");
  });

  it("can be written over before anyone reads it", () => {
    const work = vi.fn(() => "worked out");
    const record: Record<string, string> = {};
    setWhenRead(record, "later", work);
    record.later = "written over";
    expect(record.later).toBe("written over");
    expect(work).not.toHaveBeenCalled();
  });

  it("is worked out again when it failed", () => {
    const work = vi.fn(() => "worked out").mockImplementationOnce(() => { throw new Error("not yet"); });
    const record: Record<string, string> = {};
    setWhenRead(record, "later", work);
    expect(() => record.later).toThrow("not yet");
    expect(record.later).toBe("worked out");
  });
});
