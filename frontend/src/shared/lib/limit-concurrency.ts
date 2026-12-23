/**
 * Lets at most `limit` tasks run at a time, one when the limit is not a whole
 * number of them; the others start, in the order they were asked for, as the
 * earlier ones end. A task that fails gives its place to the next one too.
 */
export function limitConcurrency(limit: number): <Result>(task: () => Promise<Result>) => Promise<Result> {
  const atOnce = Number.isFinite(limit) && limit >= 1 ? Math.floor(limit) : 1;
  const waiting: Array<() => void> = [];
  let running = 0;
  const leave = (): void => {
    const next = waiting.shift();
    // The place goes straight to the next task, so one that arrives meanwhile does not take it.
    if (next) next();
    else running -= 1;
  };
  return async (task) => {
    if (running < atOnce) running += 1;
    else await new Promise<void>((resolve) => { waiting.push(resolve); });
    try {
      return await task();
    } finally {
      leave();
    }
  };
}
