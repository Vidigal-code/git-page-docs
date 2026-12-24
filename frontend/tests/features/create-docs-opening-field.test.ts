import { describe, expect, it } from "vitest";
import { openingField } from "@/page-slices/create-docs/model/editor";
import type { Part, PartRef } from "@/page-slices/create-docs/model/parts";

describe("the field the options of a part open at", () => {
  const ref: PartRef = { kind: "container", type: "md", id: 1 };
  const part: Part = { value: { id: 1, titleCss: "color: red", buttons: { items: [{ label: "Go" }] } }, documents: [] };

  it("is the one asked for, where the part has something of it", () => {
    expect(openingField(ref, part, { field: "title" })).toBe("title");
    expect(openingField(ref, part, { field: "Go", opensOn: "options" })).toBe("Go");
  });

  it("is none where the part has nothing of it: every option is shown, and what to add among them", () => {
    expect(openingField(ref, part, { field: "routeGuide" })).toBeUndefined();
  });
});
