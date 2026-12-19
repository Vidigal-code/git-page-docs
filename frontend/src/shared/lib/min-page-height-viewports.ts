/** A page one screen tall has nothing above what the reader sees. */
const SHORTEST_PAGE_IN_VIEWPORTS = 1;

/** Whether `value` can be the least height, in screens, a page must have for its way back to the top to be shown. */
export function isMinPageHeightViewports(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value > SHORTEST_PAGE_IN_VIEWPORTS;
}
