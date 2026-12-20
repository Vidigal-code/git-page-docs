/** What the caller intends to do with a path. */
export type FileAccess = "read" | "write";

/** Directories that are never read or written: repository internals run code (hooks) and hold credentials. */
const PROTECTED_DIRECTORIES: ReadonlyArray<ReadonlyArray<string>> = [[".git"]];

/** Directories that stay readable but are never written: their files run with the repository's secrets. */
const WRITE_PROTECTED_DIRECTORIES: ReadonlyArray<ReadonlyArray<string>> = [[".github", "workflows"]];

/** File names that hold credentials. */
const SECRET_FILE_NAMES = new Set([".env", ".npmrc", ".netrc", ".pypirc", "id_rsa", "id_dsa", "id_ecdsa", "id_ed25519"]);

/** `.env.<suffix>` files that document variables instead of holding them. */
const ENV_TEMPLATE_SUFFIXES = new Set(["example", "sample", "template"]);

/** Extensions of private keys and key stores. */
const SECRET_FILE_EXTENSIONS = [".pem", ".key", ".p12", ".pfx", ".jks", ".keystore"];

/** Data files named after the credentials they keep: `credentials.json`, `secrets.yml`, `service-account.json`. */
const SECRET_DATA_FILE = /^(?:credentials?|secrets?|service[-_]?account(?:[-_]?key)?)\.(?:json|ya?ml|toml|ini)$/;

const ENV_PREFIX = ".env.";

/**
 * A path segment as the operating system resolves it: case-insensitive, without
 * an alternate data stream (`name:stream`) and without trailing dots or spaces.
 */
function canonicalSegment(segment: string): string {
  const withoutStream = segment.split(":")[0];
  let end = withoutStream.length;
  while (end > 0 && (withoutStream[end - 1] === "." || withoutStream[end - 1] === " ")) end -= 1;
  return withoutStream.slice(0, end).toLowerCase();
}

function startsWithSegments(segments: ReadonlyArray<string>, prefix: ReadonlyArray<string>): boolean {
  return prefix.length <= segments.length && prefix.every((part, index) => segments[index] === part);
}

function isSecretFileName(name: string): boolean {
  if (SECRET_FILE_NAMES.has(name) || SECRET_DATA_FILE.test(name)) return true;
  if (name.startsWith(ENV_PREFIX)) return !ENV_TEMPLATE_SUFFIXES.has(name.slice(ENV_PREFIX.length));
  return SECRET_FILE_EXTENSIONS.some((extension) => name.endsWith(extension));
}

/**
 * Whether a root-relative path must not be opened for `access`. Secret files
 * and repository internals are denied for both; workflow definitions only for
 * writing.
 */
export function isProtectedPath(relativePath: string, access: FileAccess): boolean {
  const segments = relativePath.split(/[\\/]+/).map(canonicalSegment).filter((segment) => segment !== "");
  if (segments.length === 0) return false;
  if (PROTECTED_DIRECTORIES.some((directory) => startsWithSegments(segments, directory))) return true;
  if (access === "write" && WRITE_PROTECTED_DIRECTORIES.some((directory) => startsWithSegments(segments, directory))) {
    return true;
  }
  return isSecretFileName(segments.at(-1) ?? "");
}
