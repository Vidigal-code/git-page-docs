import { readFileSync } from "node:fs";

/** The oldest Node.js this package runs on, as its manifest says it: ">=22.12.0". */
export function minimumNodeVersion() {
  const { engines } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf-8"));
  return engines.node.replace(/^\D*/, "");
}

/**
 * Whether a version of Node.js is older than another one.
 *
 * @param {string} version Such as `process.versions.node`.
 * @param {string} minimum
 */
export function isOlderThan(version, minimum) {
  const numbers = (text) => text.split(".").map((piece) => Number.parseInt(piece, 10) || 0);
  const [running, needed] = [numbers(version), numbers(minimum)];
  const differing = needed.findIndex((piece, index) => (running[index] ?? 0) !== piece);
  return differing !== -1 && (running[differing] ?? 0) < needed[differing];
}
