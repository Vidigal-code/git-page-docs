/**
 * Strip every trailing `/` from a path in a single backward scan. Same result
 * as `.replace(/\/+$/, "")` without the super-linear backtracking that regex
 * incurs on long slash runs.
 *
 * @param {string} value Raw path or address such as "docs/" or "https://example.com//".
 * @returns {string} The value without the slashes at its end ("" when only slashes).
 */
export function trimTrailingSlashes(value) {
  let end = value.length;
  while (end > 0 && value[end - 1] === "/") end -= 1;
  return value.slice(0, end);
}

/**
 * Strip every leading and trailing `/` from a user-supplied path segment, one
 * scan from each end.
 *
 * @param {string} value Raw segment such as "/docs/" or "///".
 * @returns {string} The segment without surrounding slashes ("" when only slashes).
 */
export function trimSlashes(value) {
  let start = 0;
  while (value[start] === "/") start += 1;
  return trimTrailingSlashes(value.slice(start));
}
