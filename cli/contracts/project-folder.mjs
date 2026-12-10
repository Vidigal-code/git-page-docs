import { trimSlashes } from "./path-segments.mjs";

/**
 * A folder of the project as the user wrote it, at a prompt or in an option,
 * brought to the one form every consumer joins and stores: relative to the
 * project, with forward slashes.
 */

const REQUIRED = "A folder name is required.";
const PROJECT_ITSELF = "Enter a folder inside the project, such as \"gitpagelayouts\": the project folder itself cannot be used.";
const OUTSIDE = "The folder is outside the project. Enter a folder inside the project, such as \"gitpagelayouts\".";
const DRIVE = /^[A-Za-z]:/;
const SEGMENT = /^[A-Za-z0-9._-]+$/;

/** Either separator, however many times, as one forward slash; nothing at the end. */
function toPosix(value) {
  const collapsed = value.replaceAll("\\", "/").split("/").filter((segment, index) => segment !== "" || index === 0).join("/");
  return collapsed.length > 1 && collapsed.endsWith("/") ? collapsed.slice(0, -1) : collapsed;
}

/** A path that names a place on its own: a drive, or a share on another machine. */
function namesAPlace(raw) {
  return DRIVE.test(raw) || raw.startsWith("\\\\") || raw.startsWith("//");
}

/** What `given` is inside `root`, or null when it is somewhere else. Drive paths compare without case. */
function insideRoot(given, root) {
  const fold = (value) => (DRIVE.test(root) ? value.toLowerCase() : value);
  if (fold(given) === fold(root)) return "";
  return fold(given).startsWith(`${fold(root)}/`) ? given.slice(root.length + 1) : null;
}

/** The segments of a relative path with `.` dropped and `..` applied; null when it leaves the project. */
function settle(relative) {
  const kept = [];
  for (const segment of relative.split("/")) {
    if (segment === "" || segment === ".") continue;
    if (segment !== "..") kept.push(segment.trim());
    else if (kept.pop() === undefined) return null;
  }
  return kept;
}

/**
 * @param {unknown} input What the user wrote: a folder name, a relative path or a full path.
 * @param {string} root The project folder, as a full path.
 * @returns {{ folder: string } | { problem: string, usesDefault?: true }} The folder relative to the project, or why it
 *   cannot be used. `usesDefault` marks an answer that names no folder of its own: nothing, or the project folder itself.
 */
export function resolveProjectFolder(input, root) {
  const raw = typeof input === "string" ? input.trim() : "";
  if (!raw) return { problem: REQUIRED, usesDefault: true };
  const given = toPosix(raw);
  const within = insideRoot(given, toPosix(root));
  if (within === null && namesAPlace(raw)) return { problem: OUTSIDE };
  const segments = settle(trimSlashes(within ?? given));
  if (segments === null) return { problem: OUTSIDE };
  if (segments.length === 0) return { problem: PROJECT_ITSELF, usesDefault: true };
  const unusable = segments.find((segment) => !SEGMENT.test(segment));
  if (unusable !== undefined) return { problem: `"${unusable}" cannot be used as a folder name: use letters, numbers, ".", "_" and "-".` };
  return { folder: segments.join("/") };
}
