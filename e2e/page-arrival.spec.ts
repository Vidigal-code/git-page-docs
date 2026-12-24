import { expect, test, type Page } from "@playwright/test";

/** The pages that carry all of their documents, and so arrive in many parts. */
const PAGES = { "the studio": "/create-docs/", "a documentation": "/Vidigal-code/git-page-docs/" };
/** A connection of 8 Mbit/s, on which the parts of a page arrive one after the other. */
const SLOW_CONNECTION = { offline: false, latency: 20, downloadThroughput: 1_000_000, uploadThroughput: 1_000_000 };
/** The most times a page may be drawn until it is all there, with what it draws by itself meanwhile. One that starts over for each part that arrives is drawn hundreds of times. */
const MOST_DRAWN = 120;

/** Listens to each time React draws the page, where its tools for developers do. */
async function countDrawings(page: Page): Promise<() => Promise<number>> {
  await page.addInitScript(() => {
    const ignore = (): void => {};
    let drawn = 0;
    Object.assign(window, {
      drawnTimes: () => drawn,
      __REACT_DEVTOOLS_GLOBAL_HOOK__: {
        renderers: new Map(), supportsFiber: true, inject: () => 1,
        onScheduleFiberRoot: ignore, onCommitFiberUnmount: ignore, onPostCommitFiberRoot: ignore,
        onCommitFiberRoot: () => { drawn += 1; },
      },
    });
  });
  return () => page.evaluate(() => (window as unknown as { drawnTimes: () => number }).drawnTimes());
}

for (const [name, address] of Object.entries(PAGES)) {
  test(`${name} is not started over for each part of it that arrives`, async ({ page }) => {
    const drawnTimes = await countDrawings(page);
    const client = await page.context().newCDPSession(page);
    await client.send("Network.enable");
    await client.send("Network.emulateNetworkConditions", SLOW_CONNECTION);
    await page.goto(address, { waitUntil: "load" });
    const drawn = await drawnTimes();
    expect(drawn).toBeGreaterThan(0);
    expect(drawn).toBeLessThan(MOST_DRAWN);
  });
}
