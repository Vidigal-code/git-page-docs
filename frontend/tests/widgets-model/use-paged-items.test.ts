import { describe, expect, it } from "vitest";
import { ALL_ON_ONE_PAGE, pageCountOf } from "@/widgets/docs-shell/model/use-paged-items";

describe("pages of a list", () => {
  it.each([[0, 4, 1], [4, 4, 1], [5, 4, 2], [8, 4, 2], [9, 4, 3], [8, 3, 3], [3, 0, 3]])("%i items, %i to a page, take %i pages", (items, pageSize, pages) => {
    expect(pageCountOf(items, pageSize)).toBe(pages);
  });

  it("keeps every item on one page when asked to", () => {
    expect(pageCountOf(500, ALL_ON_ONE_PAGE)).toBe(1);
  });
});
