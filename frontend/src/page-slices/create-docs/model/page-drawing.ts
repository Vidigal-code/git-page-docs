/**
 * How long a page that goes on being changed may wait to be drawn. Each change
 * finds the drawing of the one before unfinished on a slow device, where the
 * page would not follow what is dragged.
 */
const LONGEST_WAIT_MS = 250;

export interface PageDrawing {
  /** Draws a change of the page: a part at a time, or at once when the page has waited for long. */
  draw: (update: () => void) => void;
  /** Told when the page has what was drawn. */
  onDrawn: () => void;
}

/** Keeps the page up with what changes it, without who changes it waiting for the page. `inParts` draws an update a part at a time. */
export function createPageDrawing(inParts: (update: () => void) => void, now: () => number = () => performance.now()): PageDrawing {
  let waitsSince: number | null = null;
  return {
    draw: (update) => {
      waitsSince ??= now();
      if (now() - waitsSince > LONGEST_WAIT_MS) update();
      else inParts(update);
    },
    onDrawn: () => {
      waitsSince = null;
    },
  };
}
