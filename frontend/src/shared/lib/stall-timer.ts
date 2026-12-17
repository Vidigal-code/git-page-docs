/** How long a reply may stay silent; slow models think for a while before the first word. */
export const REPLY_STALL_MS = 120_000;

export interface StallTimer {
  /** Something arrived: the wait starts again. */
  restart: () => void;
  stop: () => void;
}

/** Calls `onStall` when nothing restarts the timer for `REPLY_STALL_MS`. */
export function startStallTimer(onStall: () => void): StallTimer {
  let timer = setTimeout(onStall, REPLY_STALL_MS);
  return {
    restart: () => {
      clearTimeout(timer);
      timer = setTimeout(onStall, REPLY_STALL_MS);
    },
    stop: () => clearTimeout(timer),
  };
}
