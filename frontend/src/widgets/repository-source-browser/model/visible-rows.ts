/** Rows drawn before the height of the viewport is known. */
const FIRST_SCREEN_ROWS = 80;

export interface RowWindow {
  /** First row drawn, and the one after the last. */
  readonly first: number;
  readonly last: number;
}

interface RowWindowInput {
  scrollTop: number;
  viewportHeight: number;
  rowHeight: number;
  rowCount: number;
  /** Rows kept drawn above and below the viewport, so a scroll does not show a gap. */
  overscan: number;
}

/** The rows that are on screen, with a margin: the only ones that need to be in the page. */
export function visibleRows({ scrollTop, viewportHeight, rowHeight, rowCount, overscan }: RowWindowInput): RowWindow {
  if (viewportHeight <= 0 || rowHeight <= 0) return { first: 0, last: Math.min(rowCount, FIRST_SCREEN_ROWS) };
  const first = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan);
  const last = Math.min(rowCount, Math.ceil((scrollTop + viewportHeight) / rowHeight) + overscan);
  return { first: Math.min(first, last), last };
}
