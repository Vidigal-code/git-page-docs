import { test, expect, type Locator, type Page } from "@playwright/test";

/** Themes with light, dark and a white-primary palette: the backdrop and reveal must work in all. */
const THEMES = ["aurora-dark", "emerald-light", "carbon-dark"] as const;
const MAX_OVERFLOW_PX = 2;
/** WCAG AA contrast for normal-size text (button labels are 0.95rem, below the "large text" size). */
const MIN_TEXT_CONTRAST = 4.5;
/** Client controls may arrive after the dev server compiles the guide. */
const CLIENT_READY_TIMEOUT_MS = 15_000;
/** A pinned chapter should use at least this share of the stage height (no empty half). */
const MIN_CHAPTER_HEIGHT_SHARE = 0.55;
/** A landscape phone: short enough for the tour's stacked-list fallback. */
const LANDSCAPE_PHONE = { width: 844, height: 390 };
/** Wide enough for the back-to-top arrow to sit in the right margin. */
const WIDE_DESKTOP = { width: 1920, height: 960 };

/** WCAG contrast ratio between an element's text colour and its own background. */
async function textContrast(locator: Locator): Promise<number> {
  return locator.evaluate((el) => {
    const channels = (rgb: string) => (rgb.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);
    const luminance = (rgb: string) => {
      const [r, g, b] = channels(rgb).map((value) => {
        const c = value / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const style = getComputedStyle(el);
    const [light, dark] = [luminance(style.color), luminance(style.backgroundColor)].sort((a, b) => b - a);
    return (light + 0.05) / (dark + 0.05);
  });
}

async function horizontalOverflow(page: Page): Promise<number> {
  return page.evaluate(() => Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth));
}

/**
 * The guide only exists in repository-search builds, so this spec runs in the
 * `guide-*` Playwright projects against the repository-search dev server.
 */
async function openGuide(page: Page, theme: string): Promise<string[]> {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(String(error)));
  // React reports server/client markup mismatches on the console, not as page errors.
  page.on("console", (message) => {
    if (message.type() === "error" && /hydrat/i.test(message.text())) errors.push(message.text());
  });
  const response = await page.goto(`/introduction-guide?theme=${theme}`);
  expect(response?.ok()).toBe(true);
  await expect(page.getByTestId("guide-parallax-backdrop")).toBeAttached();
  // The footer control mounts in a client effect; the hero is already visible in server markup.
  await expect(page.getByTestId("guide-back-to-top").getByRole("button")).toBeAttached({ timeout: CLIENT_READY_TIMEOUT_MS });
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  return errors;
}

test.describe("introduction guide motion", () => {
  for (const theme of THEMES) {
    test(`renders the parallax guide without errors or horizontal overflow (${theme})`, async ({ page }) => {
      const errors = await openGuide(page, theme);

      const backdrop = page.getByTestId("guide-parallax-backdrop");
      await expect(backdrop).toHaveAttribute("aria-hidden", "true");
      await expect(backdrop.locator("[data-parallax-layer]")).toHaveCount(3);

      // Scroll through the whole guide: every section must end up fully visible.
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      const lastSection = page.locator("section[id]").last();
      await lastSection.scrollIntoViewIfNeeded();
      await expect.poll(() => lastSection.evaluate((el) => getComputedStyle(el.parentElement as Element).opacity)).toBe("1");

      await expect.poll(() => horizontalOverflow(page), { timeout: 10_000 }).toBeLessThanOrEqual(MAX_OVERFLOW_PX);
      expect(errors, errors.join("\n")).toHaveLength(0);
    });
  }

  test("keeps every section static and visible when the visitor prefers reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const errors = await openGuide(page, THEMES[0]);

    const sections = page.locator("section[id]");
    const count = await sections.count();
    expect(count).toBeGreaterThan(0);
    for (let index = 0; index < count; index += 1) {
      const section = sections.nth(index);
      await section.scrollIntoViewIfNeeded();
      // Snaps into its final state: fully opaque, no leftover offset.
      await expect
        .poll(() => section.evaluate((el) => {
          const style = getComputedStyle(el.parentElement as Element);
          return `${style.opacity}|${style.transform}`;
        }))
        .toBe("1|none");
    }
    const layerTransforms = await page
      .locator("[data-parallax-layer]")
      .evaluateAll((layers) => layers.map((layer) => getComputedStyle(layer).transform));
    expect(new Set(layerTransforms)).toEqual(new Set(["none"]));

    // The hero rows never drift (only the whole block fades, which is not motion).
    const heroContent = page.getByRole("heading", { level: 1 }).locator("..");
    const heroStyle = await heroContent.evaluate((el) => {
      const style = getComputedStyle(el);
      return `${style.opacity}|${style.transform}`;
    });
    expect(heroStyle).toBe("1|none");
    expect(errors, errors.join("\n")).toHaveLength(0);
  });
});

/** A chapter above this opacity counts as the one on stage. */
const VISIBLE_CHAPTER_OPACITY = 0.5;
const PAINTED_TEXT_OPACITY = 0.05;
const TRANSITION_SAMPLE_OFFSETS = [-0.05, 0, 0.05] as const;
const TRANSITION_THEME = "neon-noir-dark";
const WHEEL_DISTANCE_PX = 120;
const ORDINAL_DIGITS = 2;

interface PaintedStoryText {
  chapterIndex: number;
  tag: string;
  text: string;
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/** Scrolls to a share (0..1) of the story's scrollable distance. */
async function scrollStoryTo(page: Page, fraction: number): Promise<void> {
  const destination = await page.getByTestId("guide-story").evaluate((story, share) => {
    const bounds = story.getBoundingClientRect();
    const top = bounds.top + window.scrollY;
    const target = Math.round(top + (bounds.height - window.innerHeight) * share);
    window.scrollTo({ top: target, behavior: "instant" });
    return target;
  }, fraction);
  await expect.poll(() => page.evaluate(() => Math.round(window.scrollY))).toBe(destination);
  await page.evaluate(() => new Promise<void>((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
  }));
}

async function paintedStoryText(page: Page): Promise<PaintedStoryText[]> {
  return page.getByTestId("guide-story").evaluate((story, opacityThreshold) => {
    const chapterText = (chapter: Element, chapterIndex: number): PaintedStoryText[] => {
      const style = getComputedStyle(chapter);
      if (Number(style.opacity) <= opacityThreshold || style.visibility === "hidden" || style.display === "none") return [];
      const chapterBounds = chapter.getBoundingClientRect();
      return [...chapter.querySelectorAll("h2, p, li")].flatMap((element) => {
        const bounds = element.getBoundingClientRect();
        const range = document.createRange();
        range.selectNodeContents(element);
        return [...range.getClientRects()].flatMap((rect) => {
          const left = Math.max(rect.left, bounds.left, chapterBounds.left, 0);
          const right = Math.min(rect.right, bounds.right, chapterBounds.right, innerWidth);
          const top = Math.max(rect.top, bounds.top, chapterBounds.top, 0);
          const bottom = Math.min(rect.bottom, bounds.bottom, chapterBounds.bottom, innerHeight);
          if (right <= left || bottom <= top) return [];
          return [{ chapterIndex, tag: element.tagName, text: element.textContent?.trim() ?? "", left, right, top, bottom }];
        });
      });
    };
    return [...story.querySelectorAll("[data-story-chapter]")].flatMap(chapterText);
  }, PAINTED_TEXT_OPACITY);
}

function overlappingStoryText(painted: readonly PaintedStoryText[]): string[] {
  const overlaps: string[] = [];
  for (let index = 0; index < painted.length; index += 1) {
    const first = painted[index];
    for (const second of painted.slice(index + 1)) {
      if (first.chapterIndex === second.chapterIndex) continue;
      const width = Math.min(first.right, second.right) - Math.max(first.left, second.left);
      const height = Math.min(first.bottom, second.bottom) - Math.max(first.top, second.top);
      if (width > 0 && height > 0) overlaps.push(`${first.text} overlaps ${second.text}`);
    }
  }
  return overlaps;
}

async function expectReadableStory(page: Page, total: number): Promise<void> {
  const painted = await paintedStoryText(page);
  expect(overlappingStoryText(painted)).toEqual([]);
  const headings = new Map<number, string>();
  for (const text of painted) {
    if (text.tag === "H2") headings.set(text.chapterIndex, text.text);
  }
  expect(headings.size).toBe(1);
  const [[chapterIndex, title]] = [...headings];
  const current = page.getByTestId("guide-story").locator('button[aria-current="step"]');
  await expect(current).toHaveCount(1);
  await expect(current).toHaveText(title);
  const ordinal = String(chapterIndex + 1).padStart(ORDINAL_DIGITS, "0");
  const count = String(total).padStart(ORDINAL_DIGITS, "0");
  await expect(page.getByTestId("guide-story-counter")).toHaveText(`${ordinal} / ${count}`);
}

/** Ids of the chapters currently shown on the stage. */
async function visibleChapters(page: Page): Promise<string[]> {
  return page.locator("[data-story-chapter]").evaluateAll(
    (chapters, threshold) =>
      chapters
        .filter((chapter) => Number(getComputedStyle(chapter).opacity) > threshold)
        .map((chapter) => chapter.getAttribute("data-story-chapter") ?? ""),
    VISIBLE_CHAPTER_OPACITY,
  );
}

test.describe("introduction guide scroll story", () => {
  for (const reducedMotion of ["no-preference", "reduce"] as const) {
    test(`keeps paused chapter transitions readable in both scroll directions (${reducedMotion})`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion });
      const errors = await openGuide(page, TRANSITION_THEME);
      const total = await page.locator("[data-story-chapter]").count();
      expect(total).toBeGreaterThan(1);
      const stops = Array.from({ length: total - 1 }, (_, index) => index + 1)
        .flatMap((boundary) => TRANSITION_SAMPLE_OFFSETS.map((offset) => (boundary + offset) / total));
      for (const direction of [stops, [...stops].reverse()]) {
        for (const fraction of direction) {
          await test.step(`pause at ${fraction}`, async () => {
            await scrollStoryTo(page, fraction);
            await expectReadableStory(page, total);
          });
        }
      }
      const scrollBeforeWheel = await page.evaluate(() => window.scrollY);
      await page.mouse.wheel(0, WHEEL_DISTANCE_PX);
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(scrollBeforeWheel);
      expect(await horizontalOverflow(page)).toBeLessThanOrEqual(MAX_OVERFLOW_PX);
      expect(errors, errors.join("\n")).toHaveLength(0);
    });
  }

  for (const theme of THEMES) {
    test(`plays one chapter at a time while the page scrolls (${theme})`, async ({ page }) => {
      const errors = await openGuide(page, theme);
      const counter = page.getByTestId("guide-story-counter");
      const chapters = page.locator("[data-story-chapter]");
      const total = await chapters.count();
      expect(total).toBeGreaterThan(1);

      await scrollStoryTo(page, 0);
      await expect.poll(() => visibleChapters(page)).toHaveLength(1);
      await expect(counter).toHaveText(/^01 \/ /);

      // The middle of the second chapter's slice shows only that chapter.
      await scrollStoryTo(page, 1.5 / total);
      const second = await chapters.nth(1).getAttribute("data-story-chapter");
      await expect.poll(() => visibleChapters(page)).toEqual([second]);
      await expect(counter).toHaveText(/^02 \/ /);
      // The rail marks exactly that chapter as the current step (hidden, not removed, on narrow screens).
      const current = page.getByTestId("guide-story").locator('button[aria-current="step"]');
      await expect(current).toHaveCount(1);
      await expect(current).toHaveText(await chapters.nth(1).getByRole("heading").innerText());

      await expect.poll(() => horizontalOverflow(page), { timeout: 10_000 }).toBeLessThanOrEqual(MAX_OVERFLOW_PX);
      expect(errors, errors.join("\n")).toHaveLength(0);
    });
  }

  test("jumps to a chapter from the rail and skips to the full guide", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openGuide(page, THEMES[0]);
    const chapters = page.locator("[data-story-chapter]");
    const target = await chapters.nth(2).getAttribute("data-story-chapter");
    await page.getByTestId("guide-story").getByRole("navigation").getByRole("button").nth(2).click();
    await expect.poll(() => visibleChapters(page)).toEqual([target]);

    await page.getByTestId("guide-story").getByRole("link").focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#guide-body$/);
  });

  test("switches chapters without moving anything when the visitor prefers reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const errors = await openGuide(page, THEMES[0]);
    const chapters = page.locator("[data-story-chapter]");
    const total = await chapters.count();

    // Still one chapter on stage at a time, driven by the scroll...
    await scrollStoryTo(page, 1.5 / total);
    const second = await chapters.nth(1).getAttribute("data-story-chapter");
    await expect.poll(() => visibleChapters(page)).toEqual([second]);
    await expect(page.getByTestId("guide-story-counter")).toHaveText(/^02 \/ /);

    // ...but no layer travels or zooms.
    const transforms = await chapters
      .nth(1)
      .locator(":scope > *, li, p")
      .evaluateAll((layers) => layers.map((layer) => getComputedStyle(layer).transform));
    expect(new Set(transforms)).toEqual(new Set(["none"]));
    expect(errors, errors.join("\n")).toHaveLength(0);
  });
});

test.describe("introduction guide theme preload", () => {
  test("paints a cached theme before hydration without a hydration mismatch", async ({ page }) => {
    const hydrationErrors: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error" && /hydrat/i.test(message.text())) hydrationErrors.push(message.text());
    });
    // The first visit caches the theme catalogue; the reload runs the preload script with it.
    await openGuide(page, THEMES[0]);
    await expect.poll(() => page.evaluate(() => Object.keys(localStorage).length)).toBeGreaterThan(0);
    hydrationErrors.length = 0;
    await page.reload();
    await expect(page.getByTestId("guide-story")).toBeAttached();

    await expect.poll(() => page.evaluate(() => document.documentElement.style.getPropertyValue("--primary"))).not.toBe("");
    expect(hydrationErrors, hydrationErrors.join("\n")).toHaveLength(0);
  });
});

test.describe("introduction guide hero", () => {
  for (const theme of THEMES) {
    test(`lines up both calls to action with one shared style (${theme})`, async ({ page }) => {
      await openGuide(page, theme);
      const actions = page.locator("[data-hero-action]");
      await expect(actions).toHaveCount(2);

      const boxes = await actions.evaluateAll((elements) =>
        elements.map((el) => {
          const rect = el.getBoundingClientRect();
          const style = getComputedStyle(el);
          return { height: Math.round(rect.height), font: `${style.fontFamily}|${style.fontSize}|${style.fontWeight}` };
        }),
      );
      expect(boxes[0].height).toBe(boxes[1].height);
      expect(boxes[0].font).toBe(boxes[1].font);

      // The primary action takes its text colour from the theme's contrast token, so it stays legible
      // on any primary (including white ones).
      // Poll: the button's background eases between themes, so a single read can land mid-transition.
      await expect.poll(() => textContrast(actions.first())).toBeGreaterThanOrEqual(MIN_TEXT_CONTRAST);
    });
  }

  test("keeps the story skip link out of sight until it receives keyboard focus", async ({ page }) => {
    await openGuide(page, THEMES[0]);
    const skip = page.getByTestId("guide-story").getByRole("link");
    const hidden = await skip.boundingBox();
    expect(hidden?.width).toBeLessThanOrEqual(1);

    await skip.focus();
    const shown = await skip.boundingBox();
    expect(shown?.width).toBeGreaterThan(1);
    await expect(skip).toBeInViewport();
  });

  test("reads the title as one heading", async ({ page }) => {
    await openGuide(page, THEMES[0]);
    const heading = page.getByRole("heading", { level: 1 });
    await expect(heading).toHaveAccessibleName(/\S/);
    const glyphs = await heading.locator("[data-hero-glyph]").count();
    expect(glyphs).toBeGreaterThan(1);
  });
});

test.describe("introduction guide layout", () => {
  for (const reducedMotion of ["no-preference", "reduce"] as const) {
    test(`opens Quickstart on the first rendered frame (${reducedMotion})`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion });
      await openGuide(page, THEMES[0]);
      const getStarted = page.getByRole("button", { name: "Get started" });
      const firstFrame = getStarted.evaluate((button) => new Promise<{ top: number; storyBottom: number; height: number; hash: string }>((resolve) => {
        button.addEventListener("click", () => requestAnimationFrame(() => {
          resolve({
            top: document.getElementById("quickstart")!.getBoundingClientRect().top,
            storyBottom: document.querySelector('[data-testid="guide-story"]')!.getBoundingClientRect().bottom,
            height: window.innerHeight,
            hash: window.location.hash,
          });
        }), { once: true });
      }));

      const [destination] = await Promise.all([firstFrame, getStarted.click()]);

      expect(destination.top).toBeGreaterThanOrEqual(0);
      expect(destination.top).toBeLessThan(destination.height / 2);
      expect(destination.storyBottom).toBeLessThanOrEqual(0);
      expect(destination.hash).toBe("#quickstart");
      const heading = page.locator("#quickstart").getByRole("heading", { name: "Quickstart" });
      await expect(heading).toBeInViewport();
      const headerBottom = await page.locator("header").first().evaluate((header) => header.getBoundingClientRect().bottom);
      await expect.poll(() => heading.evaluate((title) => title.getBoundingClientRect().top)).toBeGreaterThanOrEqual(headerBottom);
    });
  }

  test("fills the first screen with the hero, so the tour starts below the fold", async ({ page }) => {
    await openGuide(page, THEMES[0]);
    const storyTop = await page.getByTestId("guide-story").evaluate((story) => story.getBoundingClientRect().top);
    const viewportHeight = page.viewportSize()?.height ?? 0;
    expect(storyTop).toBeGreaterThanOrEqual(viewportHeight - MAX_OVERFLOW_PX);
  });

  test("lets a pinned chapter fill most of the stage height", async ({ page }) => {
    await openGuide(page, THEMES[0]);
    const total = await page.locator("[data-story-chapter]").count();
    await scrollStoryTo(page, 5.5 / total);
    await expect.poll(() => visibleChapters(page)).toHaveLength(1);

    const share = await page.evaluate(() => {
      const stage = document.querySelector("[data-testid=guide-story] > div") as HTMLElement;
      const chapter = [...document.querySelectorAll("[data-story-chapter]")].find((node) => Number(getComputedStyle(node).opacity) > 0.5) as HTMLElement;
      const boxes = [...chapter.querySelectorAll("span, h2, p, li")].map((node) => node.getBoundingClientRect()).filter((box) => box.height > 0);
      const used = Math.max(...boxes.map((box) => box.bottom)) - Math.min(...boxes.map((box) => box.top));
      return used / stage.getBoundingClientRect().height;
    });
    expect(share).toBeGreaterThanOrEqual(MIN_CHAPTER_HEIGHT_SHARE);
  });

  test("returns to the top on the first rendered frame and restores keyboard focus", async ({ page }) => {
    await openGuide(page, THEMES[0]);
    const backToTop = page.getByRole("button", { name: /top|topo|arriba/i });
    await backToTop.scrollIntoViewIfNeeded();
    await expect(backToTop).toBeInViewport();

    const firstFrame = backToTop.evaluate((button) => new Promise<number>((resolve) => {
      button.addEventListener("click", () => requestAnimationFrame(() => resolve(window.scrollY)), { once: true });
    }));
    const [scrollY] = await Promise.all([firstFrame, backToTop.click()]);
    expect(scrollY).toBe(0);
    await expect(page.locator("#guide-top")).toBeFocused();
  });

  test("puts the back-to-top arrow beside the guide, level with its last content and sized like the section icons", async ({ page }) => {
    await page.setViewportSize(WIDE_DESKTOP);
    await openGuide(page, THEMES[0]);
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    const button = page.getByRole("button", { name: /top|topo|arriba/i });
    await expect(button).toBeInViewport();
    // The last section rises into place when it is revealed; measure once it has settled.
    const lastSection = page.locator("#guide-body section[id]").last();
    await expect.poll(() => lastSection.evaluate((el) => getComputedStyle(el.parentElement as Element).transform)).toBe("none");

    const layout = await page.evaluate(() => {
      const body = document.querySelector("#guide-body") as HTMLElement;
      const section = [...body.querySelectorAll("section[id]")].at(-1) as HTMLElement;
      const lastBlock = (section.lastElementChild as HTMLElement).getBoundingClientRect();
      const icon = (section.querySelector("[class*=sectionIcon]") as HTMLElement).getBoundingClientRect();
      const arrow = (document.querySelector("[data-testid=guide-back-to-top] button") as HTMLElement).getBoundingClientRect();
      return {
        besideGuide: arrow.left >= body.getBoundingClientRect().right,
        bottomGap: Math.abs(arrow.bottom - lastBlock.bottom),
        sameSize: Math.round(arrow.width) === Math.round(icon.width) && Math.round(arrow.height) === Math.round(icon.height),
      };
    });
    expect(layout.besideGuide).toBe(true);
    expect(layout.bottomGap).toBeLessThanOrEqual(MAX_OVERFLOW_PX);
    expect(layout.sameSize).toBe(true);
    await expect.poll(() => horizontalOverflow(page)).toBeLessThanOrEqual(MAX_OVERFLOW_PX);
  });

  test("stacks the tour as a list on short landscape screens, with nothing clipped", async ({ page }) => {
    await page.setViewportSize(LANDSCAPE_PHONE);
    await openGuide(page, THEMES[0]);
    const chapters = page.locator("[data-story-chapter]");
    const count = await chapters.count();
    for (let index = 0; index < count; index += 1) {
      const chapter = chapters.nth(index);
      await chapter.scrollIntoViewIfNeeded();
      await expect(chapter).toHaveCSS("opacity", "1");
      await expect(chapter.getByRole("heading")).toBeInViewport();
    }
    await expect.poll(() => horizontalOverflow(page)).toBeLessThanOrEqual(MAX_OVERFLOW_PX);
  });
});

const QUIET_WINDOW_MS = 250;
const SETTLE_TIMEOUT_MS = 5000;
const POSITION_TOLERANCE_PX = 2;
const GESTURES = [
  { name: "small", deltas: [40] },
  { name: "medium", deltas: [300] },
  { name: "burst", deltas: [2400, 2400, 2400] },
] as const;
const DIRECTIONS = [
  { name: "forward", start: 1, destination: 2, sign: 1 },
  { name: "reverse", start: 2, destination: 1, sign: -1 },
] as const;

interface RestingChapter {
  scrollY: number;
  chapterOffset: number;
  headingTop: number;
  title: string;
  counter: string;
}

async function restingChapter(page: Page): Promise<RestingChapter> {
  return page.evaluate(({ quiet, timeout }) => new Promise<RestingChapter>((resolve, reject) => {
    const started = performance.now();
    let lastChange = started;
    let previous = "";
    const sample = (now: number): void => {
      const active = [...document.querySelectorAll("[data-story-chapter]")].find((chapter) => Number(getComputedStyle(chapter).opacity) > 0.5);
      const heading = active?.querySelector("h2");
      const state = {
        scrollY: window.scrollY,
        chapterOffset: -(document.querySelector('[data-testid="guide-story"]')?.getBoundingClientRect().top ?? 0),
        headingTop: heading?.getBoundingClientRect().top ?? 0,
        title: heading?.textContent?.trim() ?? "",
        counter: document.querySelector('[data-testid="guide-story-counter"]')?.textContent?.trim() ?? "",
      };
      const signature = JSON.stringify(state);
      if (signature !== previous) lastChange = now;
      previous = signature;
      if (state.title && now - lastChange >= quiet) resolve(state);
      else if (now - started >= timeout) reject(new Error("The chapter did not reach a stable reading position"));
      else requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  }), { quiet: QUIET_WINDOW_MS, timeout: SETTLE_TIMEOUT_MS });
}

async function prepareChapter(page: Page, index: number): Promise<RestingChapter> {
  const railButton = page.getByTestId("guide-story").getByRole("navigation").getByRole("button").nth(index);
  if (await railButton.isVisible()) {
    await railButton.click();
  } else {
    const total = await page.locator("[data-story-chapter]").count();
    await scrollStoryTo(page, (index + 0.5) / total);
  }
  const state = await restingChapter(page);
  expect(state.counter).toMatch(new RegExp("^" + String(index + 1).padStart(ORDINAL_DIGITS, "0") + " / "));
  return state;
}

for (const reducedMotion of ["no-preference", "reduce"] as const) {
  test("completes exactly one chapter per wheel gesture in both directions (" + reducedMotion + ")", async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await openGuide(page, TRANSITION_THEME);
    const reference = new Map<number, RestingChapter>();
    for (const index of [1, 2]) reference.set(index, await prepareChapter(page, index));

    for (const direction of DIRECTIONS) {
      for (const gesture of GESTURES) {
        await test.step(direction.name + " " + gesture.name, async () => {
          await prepareChapter(page, direction.start);
          const viewport = page.viewportSize();
          expect(viewport).not.toBeNull();
          await page.mouse.move((viewport?.width ?? 0) / 2, (viewport?.height ?? 0) / 2);
          await Promise.all(gesture.deltas.map((delta) => page.mouse.wheel(0, delta * direction.sign)));
          const resting = await restingChapter(page);
          const expected = reference.get(direction.destination);
          expect(expected).toBeDefined();
          expect(resting.counter).toBe(expected?.counter);
          expect(resting.title).toBe(expected?.title);
          expect(Math.abs(resting.chapterOffset - (expected?.chapterOffset ?? 0))).toBeLessThanOrEqual(POSITION_TOLERANCE_PX);
          expect(Math.abs(resting.headingTop - (expected?.headingTop ?? 0))).toBeLessThanOrEqual(POSITION_TOLERANCE_PX);
        });
      }
    }
  });
}

const KEYBOARD_STEPS = [
  { key: "ArrowDown", start: 1, destination: 2 },
  { key: "PageDown", start: 1, destination: 2 },
  { key: "ArrowUp", start: 2, destination: 1 },
  { key: "PageUp", start: 2, destination: 1 },
] as const;

for (const step of KEYBOARD_STEPS) {
  test("completes one full chapter with " + step.key, async ({ page }) => {
    await openGuide(page, TRANSITION_THEME);
    const expected = await prepareChapter(page, step.destination);
    await prepareChapter(page, step.start);
    const viewport = page.viewportSize();
    if (!viewport) throw new Error("The browser viewport is required");
    await page.mouse.click(viewport.width * 0.9, viewport.height * 0.85);
    await page.keyboard.press(step.key);
    const resting = await restingChapter(page);
    expect(resting.counter).toBe(expected.counter);
    expect(Math.abs(resting.chapterOffset - expected.chapterOffset)).toBeLessThanOrEqual(POSITION_TOLERANCE_PX);
  });
}

test("completes one full chapter after a native touch swipe", async ({ page, hasTouch }) => {
  // The touch project exercises this gesture; desktop projects have no native touch input.
  test.skip(!hasTouch, "The gesture requires a touch-enabled browser");
  await openGuide(page, TRANSITION_THEME);
  const expected = await prepareChapter(page, 2);
  await prepareChapter(page, 1);
  const viewport = page.viewportSize();
  if (!viewport) throw new Error("The browser viewport is required");
  const client = await page.context().newCDPSession(page);
  const x = viewport.width / 2;
  const startY = viewport.height * 0.7;
  const swipeOffsetsPx = [8, 16, 24, 120];
  try {
    await client.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y: startY }] });
    for (const offset of swipeOffsetsPx) {
      await client.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [{ x, y: startY - offset }],
      });
      await page.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())));
    }
    await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  } finally {
    await client.detach();
  }
  const resting = await restingChapter(page);
  expect(resting.counter).toBe(expected.counter);
  expect(Math.abs(resting.chapterOffset - expected.chapterOffset)).toBeLessThanOrEqual(POSITION_TOLERANCE_PX);
});

interface ChapterLayerPosition {
  text: string;
  top: number;
  width: number;
}

test("keeps a chapter in a complete reading position between scroll stops", async ({ page }) => {
  await openGuide(page, TRANSITION_THEME);
  const total = await page.locator("[data-story-chapter]").count();
  const positions: ChapterLayerPosition[][] = [];
  for (const offset of [0.1, 0.9]) {
    await page.getByTestId("guide-story").evaluate((story, fraction) => {
      const bounds = story.getBoundingClientRect();
      window.scrollTo({ top: bounds.top + window.scrollY + (bounds.height - innerHeight) * fraction, behavior: "instant" });
    }, (1 + offset) / total);
    await restingChapter(page);
    const layers = await page.locator("[data-story-chapter]").evaluateAll((chapters) => {
      const chapter = chapters.find((element) => Number(getComputedStyle(element).opacity) > 0.5);
      if (!chapter) throw new Error("No visible chapter");
      return [...chapter.querySelectorAll("h2, p, :scope > span")].map((element) => {
        const bounds = element.getBoundingClientRect();
        return { text: element.textContent?.trim() ?? "", top: bounds.top, width: bounds.width };
      });
    });
    positions.push(layers);
  }
  expect(positions[0].length).toBeGreaterThan(0);
  expect(positions[1].map((layer) => layer.text)).toEqual(positions[0].map((layer) => layer.text));
  for (const [index, layer] of positions[0].entries()) {
    expect(Math.abs(positions[1][index].top - layer.top)).toBeLessThanOrEqual(POSITION_TOLERANCE_PX);
    expect(Math.abs(positions[1][index].width - layer.width)).toBeLessThanOrEqual(POSITION_TOLERANCE_PX);
  }
});


test("allows native scrolling out of both ends of the tour", async ({ page }) => {
  await openGuide(page, TRANSITION_THEME);
  const total = await page.locator("[data-story-chapter]").count();
  const viewport = page.viewportSize();
  if (!viewport) throw new Error("The browser viewport is required");
  for (const edge of [
    { index: 0, delta: -viewport.height * 2, key: "ArrowUp" },
    { index: total - 1, delta: viewport.height * 2, key: "ArrowDown" },
  ]) {
    for (const input of ["wheel", "keyboard"]) {
      await prepareChapter(page, edge.index);
      await page.mouse.click(viewport.width * 0.9, viewport.height * 0.85);
      if (input === "wheel") {
        const wheelDeltaPx = 60;
        const wheelEvents = 12;
        await Promise.all(Array.from({ length: wheelEvents }, () => page.mouse.wheel(0, Math.sign(edge.delta) * wheelDeltaPx)));
      }
      else {
        const repeats = 12;
        try {
          for (let repetition = 0; repetition < repeats; repetition += 1) {
            await page.keyboard.down(edge.key);
            await page.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())));
          }
        } finally {
          await page.keyboard.up(edge.key);
        }
      }
      await expect.poll(() => page.getByTestId("guide-story").evaluate((story) => {
        const bounds = story.getBoundingClientRect();
        return bounds.top > 0 || bounds.bottom < innerHeight;
      })).toBe(true);
      await restingChapter(page);
    }
  }
});

for (const reducedMotion of ["no-preference", "reduce"] as const) {
  test("pauses guide effects without resetting the selected chapter (" + reducedMotion + ")", async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    const errors = await openGuide(page, TRANSITION_THEME);
    await prepareChapter(page, 1);
    const menu = page.getByRole("button", { name: "Open menu", exact: true });
    if (await menu.isVisible()) await menu.click();
    const before = await restingChapter(page);
    const heading = await page.getByTestId("guide-story").getByRole("heading", { name: before.title, exact: true }).elementHandle();
    const motionRoot = page.locator("[data-guide-motion]");
    if (reducedMotion === "no-preference") {
      const pause = page.getByRole("button", { name: "Pause guide animations", exact: true });
      await expect(pause).toHaveCount(1);
      await expect(pause).toHaveAttribute("aria-pressed", "false");
      await pause.click();
    }
    const resume = page.getByRole("button", {
      name: reducedMotion === "reduce" ? "Animations reduced by your system" : "Resume guide animations",
      exact: true,
    });
    await expect(resume).toHaveAttribute("aria-pressed", "true");
    await expect(motionRoot).toHaveAttribute("data-guide-motion", "disabled");
    await expect(page.getByTestId("guide-story-counter")).toHaveText(before.counter);
    expect(await heading?.evaluate((element) => element.isConnected)).toBe(true);
    expect(await page.evaluate(() => window.scrollY)).toBe(before.scrollY);
    const pausedTransforms = await page.locator("[data-parallax-layer]").evaluateAll((layers) => layers.map((layer) => getComputedStyle(layer).transform));
    expect(new Set(pausedTransforms)).toEqual(new Set(["none"]));
    if (reducedMotion === "reduce") await expect(resume).toBeDisabled();
    else await resume.click();
    await expect(motionRoot).toHaveAttribute("data-guide-motion", reducedMotion === "reduce" ? "disabled" : "enabled");
    await expect(page.getByTestId("guide-story-counter")).toHaveText(before.counter);
    expect(await heading?.evaluate((element) => element.isConnected)).toBe(true);
    expect(errors).toEqual([]);
  });
}
