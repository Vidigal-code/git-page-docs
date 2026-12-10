import { expect, test, type Locator } from '@playwright/test';

const VIEWPORT_WIDTHS = [320, 375, 768];
const VIEWPORT_HEIGHT = 812;
const GEOMETRY_TOLERANCE = 1;
const MAXIMUM_TOC_INSET = 20;
const MINIMUM_MOBILE_GAP = 8;
const MAXIMUM_MOBILE_GAP = 16;
/** The guide stands further from the content than the other parts do from each other. */
const MAXIMUM_GUIDE_GAP = 24;
const MINIMUM_TOUCH_TARGET = 44;

async function bounds(locator: Locator) {
  const box = await locator.boundingBox();
  if (!box) throw new Error('Expected visible document content');
  return box;
}

for (const width of VIEWPORT_WIDTHS) {
test(`mobile documents keep a full-width centered guide and compact unobstructed spacing at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: VIEWPORT_HEIGHT });
  await page.goto('/?lang=en&menu=en&id=2', { waitUntil: 'domcontentloaded' });
  const main = page.getByRole('main');
  const aside = main.getByRole('complementary', { name: 'Table of contents', exact: true });
  const guide = aside.getByRole('navigation', { name: 'Table of contents', exact: true });
  const breadcrumb = main.getByRole('navigation', { name: 'Breadcrumb', exact: true });
  const header = main.locator('header').filter({ has: page.getByRole('heading', { name: 'Project overview', exact: true }) });
  await expect(guide).toBeVisible();
  await expect(header).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const asideBounds = await bounds(aside);
  const guideBounds = await bounds(guide);
  const articleBounds = await bounds(main.locator('article').last());
  expect(Math.abs(asideBounds.width - articleBounds.width)).toBeLessThanOrEqual(GEOMETRY_TOLERANCE);
  expect(Math.abs(guideBounds.x + guideBounds.width / 2 - asideBounds.x - asideBounds.width / 2)).toBeLessThanOrEqual(GEOMETRY_TOLERANCE);
  expect(guideBounds.x - asideBounds.x).toBeLessThanOrEqual(MAXIMUM_TOC_INSET);
  const guideContentGap = articleBounds.y - asideBounds.y - asideBounds.height;
  expect(guideContentGap).toBeGreaterThanOrEqual(MINIMUM_MOBILE_GAP);
  expect(guideContentGap).toBeLessThanOrEqual(MAXIMUM_GUIDE_GAP);
  const firstLink = guide.getByRole('link').first();
  const linkBounds = await bounds(firstLink);
  if (await page.evaluate(() => matchMedia('(pointer: coarse)').matches)) {
    expect(linkBounds.height).toBeGreaterThanOrEqual(MINIMUM_TOUCH_TARGET);
  }
  const textCenter = await firstLink.evaluate(link => {
    const range = document.createRange();
    range.selectNodeContents(link);
    const rectangle = range.getBoundingClientRect();
    return rectangle.x + rectangle.width / 2;
  });
  expect(Math.abs(textCenter - linkBounds.x - linkBounds.width / 2)).toBeLessThanOrEqual(GEOMETRY_TOLERANCE);
  const breadcrumbBounds = await bounds(breadcrumb);
  const headerBounds = await bounds(header);
  const titleGap = headerBounds.y - breadcrumbBounds.y - breadcrumbBounds.height;
  expect(titleGap).toBeGreaterThanOrEqual(MINIMUM_MOBILE_GAP);
  expect(titleGap).toBeLessThanOrEqual(MAXIMUM_MOBILE_GAP);
  const footerBounds = await bounds(page.getByRole('contentinfo'));
  const footerGap = footerBounds.y - articleBounds.y - articleBounds.height;
  expect(footerGap).toBeGreaterThanOrEqual(MINIMUM_MOBILE_GAP);
  expect(footerGap).toBeLessThanOrEqual(MAXIMUM_MOBILE_GAP + GEOMETRY_TOLERANCE);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(GEOMETRY_TOLERANCE);
  const destination = guide.getByRole('link').last();
  const target = decodeURIComponent((await destination.getAttribute('href') ?? '').slice(1));
  await destination.click();
  await expect(page).toHaveURL(url => decodeURIComponent(url.hash.slice(1)) === target);
  await page.screenshot({ path: test.info().outputPath(`compact-mobile-document-${width}.png`) });
});

}
