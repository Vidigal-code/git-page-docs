import { describe, expect, it, vi } from "vitest";
import { createPageDrawing } from "@/page-slices/create-docs/model/page-drawing";

/** A page whose drawings in parts are only noted, with a clock of its own. */
function pageWithClock() {
  const clock = { now: 1000 };
  const inParts = vi.fn<(update: () => void) => void>();
  return { clock, inParts, drawing: createPageDrawing(inParts, () => clock.now) };
}

describe("the drawing of a page that goes on being changed", () => {
  it("is made a part at a time, so that nobody waits for it", () => {
    const { inParts, drawing } = pageWithClock();
    const update = vi.fn();
    drawing.draw(update);
    expect(inParts).toHaveBeenCalledExactlyOnceWith(update);
    expect(update).not.toHaveBeenCalled();
  });

  it("is made at once when the changes keep the page from being drawn for long", () => {
    const { clock, inParts, drawing } = pageWithClock();
    const [first, second, third] = [vi.fn(), vi.fn(), vi.fn()];
    drawing.draw(first);
    clock.now += 120;
    drawing.draw(second);
    clock.now += 200;
    drawing.draw(third);
    expect(inParts.mock.calls).toEqual([[first], [second]]);
    expect(third).toHaveBeenCalledOnce();
  });

  it("waits again from the first change after the page was drawn", () => {
    const { clock, inParts, drawing } = pageWithClock();
    drawing.draw(vi.fn());
    clock.now += 5000;
    drawing.onDrawn();
    const late = vi.fn();
    drawing.draw(late);
    clock.now += 100;
    drawing.draw(late);
    expect(inParts).toHaveBeenCalledTimes(3);
    expect(late).not.toHaveBeenCalled();
  });
});
