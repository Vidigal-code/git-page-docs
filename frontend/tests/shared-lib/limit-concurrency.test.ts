import { describe, expect, it } from "vitest";
import { limitConcurrency } from "@/shared/lib/limit-concurrency";

/** A task that ends when it is told to, and says when it started. */
function createTask(started: string[], name: string): { run: () => Promise<string>; end: (failure?: Error) => void } {
  let settle: (failure?: Error) => void = () => undefined;
  const run = (): Promise<string> => {
    started.push(name);
    return new Promise<string>((resolve, reject) => {
      settle = (failure) => (failure ? reject(failure) : resolve(name));
    });
  };
  return { run, end: (failure) => settle(failure) };
}

/** Lets every task that can start do so. */
const settle = (): Promise<void> => new Promise((resolve) => { setTimeout(resolve, 0); });

describe("limitConcurrency", () => {
  it("lets as many tasks run as its limit, and starts the others in their order as the earlier ones end", async () => {
    const started: string[] = [];
    const limited = limitConcurrency(2);
    const tasks = ["a", "b", "c", "d"].map((name) => createTask(started, name));

    const results = tasks.map((task) => limited(task.run));
    await settle();
    expect(started).toEqual(["a", "b"]);

    tasks[1].end();
    await settle();
    expect(started).toEqual(["a", "b", "c"]);

    tasks[0].end();
    await settle();
    expect(started).toEqual(["a", "b", "c", "d"]);

    tasks[2].end();
    tasks[3].end();
    expect(await Promise.all(results)).toEqual(["a", "b", "c", "d"]);
  });

  it("gives the place of a task that fails to the next one, and its failure to who asked for it", async () => {
    const started: string[] = [];
    const limited = limitConcurrency(1);
    const [first, second] = ["a", "b"].map((name) => createTask(started, name));

    const failed = limited(first.run);
    const result = limited(second.run);
    first.end(new Error("broken"));

    await expect(failed).rejects.toThrow("broken");
    await settle();
    expect(started).toEqual(["a", "b"]);
    second.end();
    expect(await result).toBe("b");
  });

  it("never lets a task that arrives while a place changes hands run beside the limit", async () => {
    const started: string[] = [];
    const limited = limitConcurrency(1);
    const [first, second, third] = ["a", "b", "c"].map((name) => createTask(started, name));
    let running = 0;
    let most = 0;
    const counted = (task: { run: () => Promise<string> }) => async (): Promise<string> => {
      running += 1;
      most = Math.max(most, running);
      try {
        return await task.run();
      } finally {
        running -= 1;
      }
    };

    const results = [limited(counted(first)), limited(counted(second))];
    await settle();
    first.end();
    // Asked in the same turn the first one ends: the place is already the second one's.
    results.push(limited(counted(third)));
    await settle();
    second.end();
    await settle();
    third.end();

    expect(await Promise.all(results)).toEqual(["a", "b", "c"]);
    expect(most).toBe(1);
    expect(started).toEqual(["a", "b", "c"]);
  });

  it.each([0, -3, Number.NaN, 1.9])("runs one task at a time for a limit of %s", async (limit) => {
    const started: string[] = [];
    const limited = limitConcurrency(limit);
    const [first, second] = ["a", "b"].map((name) => createTask(started, name));

    const results = [limited(first.run), limited(second.run)];
    await settle();
    expect(started).toEqual(["a"]);

    first.end();
    await settle();
    second.end();
    expect(await Promise.all(results)).toEqual(["a", "b"]);
  });
});
