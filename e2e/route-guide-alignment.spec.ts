import { expect, test } from "@playwright/test";
import { ALIGNMENT_GUIDE_ROUTES } from "./fixtures/markdown-site-config";

type Alignment = "left" | "center" | "right";

const WIDE_SCREEN = { width: 1280, height: 860 };
const NARROW_SCREENS = [{ width: 360, height: 780 }, { width: 1024, height: 860 }];
/** Room for rounding when two edges are compared. */
const EDGE_TOLERANCE = 1.5;
/** Room a short entry leaves at the side its text does not stand at. */
const CLEAR_ROOM = 8;
/** Room between the entries and the scroll bar of the guide, where the mark of the entry being read may stand. */
const SCROLL_BAR_ROOM = 12;
const MAX_OVERFLOW_PX = 1;
/** The entries of the guide fixture, from the title of the document to its deepest indexed heading. */
const ENTRIES = ["Configurable document guide", "Main section", "Useful detail"];
const SHORT_ENTRY = "Useful detail";

const GUIDES: { routeId: number; name: string; wide: Alignment; narrow: Alignment }[] = [
  { routeId: ALIGNMENT_GUIDE_ROUTES.leftUnaligned.id, name: "a guide at the left that sets no alignment", wide: "left", narrow: "center" },
  { routeId: ALIGNMENT_GUIDE_ROUTES.centerUnaligned.id, name: "a guide in the middle that sets no alignment", wide: "center", narrow: "center" },
  { routeId: ALIGNMENT_GUIDE_ROUTES.leftAlignedRight.id, name: "a guide at the left aligned to the right", wide: "right", narrow: "right" },
  { routeId: ALIGNMENT_GUIDE_ROUTES.centerAlignedLeft.id, name: "a guide in the middle aligned to the left", wide: "left", narrow: "left" },
  { routeId: ALIGNMENT_GUIDE_ROUTES.rightAlignedCenter.id, name: "a guide at the right aligned to the middle", wide: "center", narrow: "center" },
];

interface EntryPlacement {
  /** Room between the text and the left and the right of its entry, inside the padding of the entry. */
  roomAtLeft: number;
  roomAtRight: number;
  textLeft: number;
  textRight: number;
  /** Where the mark of the entry being read stands in its entry, when the entry has one. */
  markAtLeft: number | null;
  markAtRight: number | null;
}

/** Where the text of each entry of the guide stands, by the name of the entry. */
function entryPlacements(guide: Element): Record<string, EntryPlacement> {
  const placements: Record<string, EntryPlacement> = {};
  for (const link of guide.querySelectorAll("a")) {
    const range = document.createRange();
    range.selectNodeContents(link);
    const text = range.getBoundingClientRect();
    const box = link.getBoundingClientRect();
    const style = getComputedStyle(link);
    const mark = getComputedStyle(link, "::before");
    const hasMark = mark.content !== "none";
    placements[link.textContent ?? ""] = {
      roomAtLeft: text.left - box.left - Number.parseFloat(style.paddingLeft),
      roomAtRight: box.right - Number.parseFloat(style.paddingRight) - text.right,
      textLeft: text.left,
      textRight: text.right,
      markAtLeft: hasMark ? Number.parseFloat(mark.left) : null,
      markAtRight: hasMark ? Number.parseFloat(mark.right) : null,
    };
  }
  return placements;
}

interface GuideRooms {
  /** Room between the entries and the left and the right border of the guide. */
  left: number;
  right: number;
  /** Room between the entries and the scroll bar, or where one would stand. */
  toScrollBar: number;
}

/** The room the guide leaves around its entries. */
function guideRooms(guide: Element): GuideRooms {
  const entries = [...guide.querySelectorAll("a")].map((link) => link.getBoundingClientRect());
  const right = Math.max(...entries.map((entry) => entry.right));
  const scroller = guide.parentElement!;
  const box = guide.closest("aside")!.getBoundingClientRect();
  return {
    left: Math.min(...entries.map((entry) => entry.left)) - box.left,
    right: box.right - right,
    toScrollBar: scroller.getBoundingClientRect().left + scroller.clientLeft + scroller.clientWidth - right,
  };
}

/** Checks that the entries stand near the side they are aligned to, in the middle of the guide when centred, and never against its scroll bar. */
function expectRooms({ left, right, toScrollBar }: GuideRooms, alignment: Alignment): void {
  expect(toScrollBar).toBeGreaterThanOrEqual(SCROLL_BAR_ROOM);
  if (alignment === "center") expect(Math.abs(left - right)).toBeLessThanOrEqual(EDGE_TOLERANCE);
  else if (alignment === "left") expect(left).toBeLessThan(right);
  else expect(right).toBeLessThan(left);
}

/** The middle of the text of an entry. */
function middle({ textLeft, textRight }: EntryPlacement): number {
  return (textLeft + textRight) / 2;
}

/** Checks that the text of every entry stands at `alignment` inside its entry. */
function expectAligned(placements: Record<string, EntryPlacement>, alignment: Alignment): void {
  expect(Object.keys(placements)).toEqual(ENTRIES);
  const short = placements[SHORT_ENTRY];
  if (alignment === "left") {
    for (const name of ENTRIES) expect(placements[name].roomAtLeft, name).toBeLessThanOrEqual(EDGE_TOLERANCE);
    expect(short.roomAtRight).toBeGreaterThan(CLEAR_ROOM);
  } else if (alignment === "right") {
    for (const name of ENTRIES) expect(placements[name].roomAtRight, name).toBeLessThanOrEqual(EDGE_TOLERANCE);
    expect(short.roomAtLeft).toBeGreaterThan(CLEAR_ROOM);
  } else {
    for (const name of ENTRIES) expect(Math.abs(placements[name].roomAtLeft - placements[name].roomAtRight), name).toBeLessThanOrEqual(EDGE_TOLERANCE);
    expect(short.roomAtLeft).toBeGreaterThan(CLEAR_ROOM);
  }
}

/** Checks that a deeper heading steps in from the side the entries are aligned to, and that centred ones share their middle. */
function expectSteps(placements: Record<string, EntryPlacement>, alignment: Alignment): void {
  const [title, section, detail] = ENTRIES.map((name) => placements[name]);
  if (alignment === "left") {
    expect(section.textLeft).toBeGreaterThan(title.textLeft + EDGE_TOLERANCE);
    expect(detail.textLeft).toBeGreaterThan(section.textLeft + EDGE_TOLERANCE);
  } else if (alignment === "right") {
    expect(section.textRight).toBeLessThan(title.textRight - EDGE_TOLERANCE);
    expect(detail.textRight).toBeLessThan(section.textRight - EDGE_TOLERANCE);
  } else {
    expect(Math.abs(middle(section) - middle(title))).toBeLessThanOrEqual(EDGE_TOLERANCE);
    expect(Math.abs(middle(detail) - middle(section))).toBeLessThanOrEqual(EDGE_TOLERANCE);
  }
}

/** Checks that no entry steps in: every text starts, ends or is centred at the same place. */
function expectNoSteps(placements: Record<string, EntryPlacement>, alignment: Alignment): void {
  const [title, section, detail] = ENTRIES.map((name) => placements[name]);
  const edge = (placement: EntryPlacement): number => {
    if (alignment === "left") return placement.textLeft;
    return alignment === "right" ? placement.textRight : middle(placement);
  };
  expect(Math.abs(edge(section) - edge(title))).toBeLessThanOrEqual(EDGE_TOLERANCE);
  expect(Math.abs(edge(detail) - edge(section))).toBeLessThanOrEqual(EDGE_TOLERANCE);
}

for (const { routeId, name, wide, narrow } of GUIDES) {
  test(`the entries of ${name} stand at the ${wide} on a wide screen and at the ${narrow} on a narrow one`, async ({ page }) => {
    await page.setViewportSize(WIDE_SCREEN);
    await page.goto(`/?menu=en&id=${routeId}`, { waitUntil: "domcontentloaded" });
    const guide = page.getByRole("navigation", { name: "Table of contents", exact: true });
    await expect(guide.getByRole("link", { name: SHORT_ENTRY, exact: true })).toBeVisible({ timeout: 30_000 });
    await page.evaluate(() => document.fonts.ready);

    // The entry being read carries a mark, at the side the entries are aligned to. Which entry it is
    // depends on where the short document stops, so the mark is read from the one that has it.
    await guide.getByRole("link", { name: "Main section", exact: true }).click();
    await expect(guide.locator('a[aria-current="location"]')).toHaveCount(1);
    await expect(async () => {
      const placements = await guide.evaluate(entryPlacements);
      expectAligned(placements, wide);
      expectSteps(placements, wide);
      expectRooms(await guide.evaluate(guideRooms), wide);
      const marks = Object.values(placements).filter((placement) => placement.markAtLeft !== null);
      expect(marks).toHaveLength(1);
      expect(wide === "right" ? marks[0].markAtRight : marks[0].markAtLeft).toBe(0);
    }).toPass({ timeout: 15_000 });

    for (const screen of NARROW_SCREENS) {
      await page.setViewportSize(screen);
      await expect(async () => {
        const placements = await guide.evaluate(entryPlacements);
        expectAligned(placements, narrow);
        expectNoSteps(placements, narrow);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(MAX_OVERFLOW_PX);
      }, `${screen.width}px`).toPass({ timeout: 15_000 });
    }
  });
}
