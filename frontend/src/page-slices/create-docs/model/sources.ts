import { ConfigModuleError, parseConfigModule } from "@gitpagedocs/tools/config-format";
import type { SourceOrigin } from "@/entities/docs";
import { StudioError, format, isJsonObject, type Project } from "./project";

/** Where a configuration writes the text its container shows, when it names no file for it. */
const SOURCE_KEY = "source";
const JSON_FILE = /\.json$/i;

/** What a text says as JSON; undefined for a text that is not JSON. */
function readJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

/** What a script exports as its configuration, read as data; undefined for a script that cannot be read as one. */
function readScript(text: string, path: string): unknown {
  try {
    return parseConfigModule(text, path);
  } catch (reason) {
    if (reason instanceof ConfigModuleError) return undefined;
    throw reason;
  }
}

/** A configuration written as JSON with another text as its `source`; undefined for a file that is not such a configuration. */
function jsonWithSource(text: string, source: string): string | undefined {
  const config = readJson(text);
  return isJsonObject(config) ? format({ ...config, [SOURCE_KEY]: source }) : undefined;
}

/**
 * A configuration written as a script with another text as its `source`. The
 * script is not written again: the one string that holds the text is replaced
 * where it stands, and the script is read once more to prove that nothing
 * else of what it says changed. Undefined for a script that writes the text
 * in another way, which is left for its user to edit as the file it is.
 */
function scriptWithSource(text: string, path: string, source: string): string | undefined {
  const before = readScript(text, path);
  if (!isJsonObject(before) || typeof before[SOURCE_KEY] !== "string") return undefined;
  const written = JSON.stringify(before[SOURCE_KEY]);
  const at = text.indexOf(written);
  if (at < 0 || text.includes(written, at + 1)) return undefined;
  const next = `${text.slice(0, at)}${JSON.stringify(source)}${text.slice(at + written.length)}`;
  const expected = JSON.stringify({ ...before, [SOURCE_KEY]: source });
  return JSON.stringify(readScript(next, path)) === expected ? next : undefined;
}

/**
 * The documentation after the text of a program or of a diagram was edited
 * where its container is drawn. A text with a file of its own takes the place
 * of what that file held; a text a configuration writes in its `source` is
 * changed there, in a JSON file or in a script that writes it as one string.
 */
export function withSourceEdit(files: Project, { path, kind }: SourceOrigin, source: string): Project {
  const text = files[path];
  if (typeof text !== "string") throw new StudioError("unknownPart", path);
  if (kind === "file") return { ...files, [path]: source };
  const written = JSON_FILE.test(path) ? jsonWithSource(text, source) : scriptWithSource(text, path, source);
  if (written === undefined) throw new StudioError("inlineSource", path);
  return { ...files, [path]: written };
}
