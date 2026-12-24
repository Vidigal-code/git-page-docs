import { describe, expect, it } from "vitest";
import { barPlace, hiddenBelow, panelSide } from "@/page-slices/create-docs/ui/in-place/use-bar-place";

const VIEW = { top: 60, bottom: 700, left: 0, right: 1000 };
const SIZE = { width: 300, height: 40 };
const box = (top: number, height: number, left = 200, width = 400) => ({ top, bottom: top + height, left, right: left + width });

describe("where the bar of what was pressed stands", () => {
  it("is above it, from the same side", () => {
    expect(barPlace(box(300, 50), SIZE, VIEW)).toEqual({ top: 252, left: 200 });
  });

  it("is under it where there is no room above", () => {
    expect(barPlace(box(80, 50), SIZE, VIEW)).toEqual({ top: 138, left: 200 });
  });

  it("stays at the top over something taller than the window", () => {
    expect(barPlace(box(-500, 3000), SIZE, VIEW)).toEqual({ top: 68, left: 200 });
  });

  it("never leaves what is seen, at any side", () => {
    expect(barPlace(box(300, 50, 900, 90), SIZE, VIEW).left).toBe(692);
    expect(barPlace(box(300, 50, -40), SIZE, VIEW).left).toBe(8);
    expect(barPlace(box(2000, 50), SIZE, VIEW).top).toBe(652);
    expect(barPlace(box(-200, 50), SIZE, VIEW).top).toBe(68);
    // A bar wider than the room it has begins where the room does.
    expect(barPlace(box(300, 50), { width: 1200, height: 40 }, VIEW).left).toBe(8);
  });

  it("leaves the room of the panel beside it to the panel", () => {
    expect(barPlace(box(300, 50, 600), SIZE, { ...VIEW, right: 680 }).left).toBe(372);
    expect(barPlace(box(300, 50, 20), SIZE, { ...VIEW, left: 320 }).left).toBe(328);
  });
});

describe("how far the page goes up for something to be seen over a bar at its end", () => {
  it("is nothing for what is seen already", () => {
    expect(hiddenBelow(box(300, 50), VIEW)).toBe(0);
    expect(hiddenBelow(box(642, 50), VIEW)).toBe(0);
  });

  it("is what the bar is over, with room between them", () => {
    expect(hiddenBelow(box(690, 50), VIEW)).toBe(48);
  });

  it("is nothing for what is taller than what is seen, which stays where it was pressed", () => {
    expect(hiddenBelow(box(200, 3000), VIEW)).toBe(0);
    expect(hiddenBelow(box(-500, 3000), VIEW)).toBe(0);
  });
});

describe("the side of the panel", () => {
  it("is the one away from what is changed", () => {
    expect(panelSide(box(0, 10, 20, 200), 1000)).toBe("right");
    expect(panelSide(box(0, 10, 750, 200), 1000)).toBe("left");
    expect(panelSide(box(0, 10, 0, 1000), 1000)).toBe("right");
  });
});
