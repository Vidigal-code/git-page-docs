import { describe, expect, it } from "vitest";
import { mapWithLimit } from "@/shared/lib/map-with-limit";

const later = (milliseconds: number) => new Promise<void>((resolve) => { setTimeout(resolve, milliseconds); });

describe("mapWithLimit", () => {
  it("gives the results in the order of the items, whatever the order they finish in", async () => {
    const waits = [30, 1, 15, 5];

    const results = await mapWithLimit(waits, 4, async (wait, index) => {
      await later(wait);
      return `${index}:${wait}`;
    });

    expect(results).toEqual(["0:30", "1:1", "2:15", "3:5"]);
  });

  it("never runs more tasks at once than its limit, and runs that many when there are enough", async () => {
    let running = 0;
    let most = 0;

    await mapWithLimit(Array.from({ length: 10 }, (_, index) => index), 3, async () => {
      running += 1;
      most = Math.max(most, running);
      await later(3);
      running -= 1;
    });

    expect(most).toBe(3);
  });

  it("runs one task at a time when the limit is not a positive number", async () => {
    let running = 0;
    let most = 0;

    const results = await mapWithLimit([1, 2, 3], 0, async (item) => {
      running += 1;
      most = Math.max(most, running);
      await later(1);
      running -= 1;
      return item * 2;
    });

    expect(results).toEqual([2, 4, 6]);
    expect(most).toBe(1);
  });

  it("gives nothing for no item", async () => {
    await expect(mapWithLimit([], 4, async () => 1)).resolves.toEqual([]);
  });

  it("fails with the failure of a task and starts no other after it", async () => {
    const started: number[] = [];

    await expect(mapWithLimit([0, 1, 2, 3, 4, 5], 2, async (item) => {
      started.push(item);
      // The failing task is over before the other one, so nothing is started in between.
      await later(item === 1 ? 1 : 10);
      if (item === 1) throw new Error("unreadable");
      return item;
    })).rejects.toThrow("unreadable");

    await later(20);
    expect(started).toEqual([0, 1]);
  });
});
