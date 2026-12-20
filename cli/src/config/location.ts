import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { type UserConfigDirContext, resolveUserConfigDir } from "@gitpagedocs/tools";
import { ConfigurationError } from "@gitpagedocs/tools/errors";
import { readTextIfPresent } from "../files";
import { CONFIG_FILE_NAME } from "./model";
import { isSection } from "./settings";

/** Names where the configuration file is when it is not in the folder of the CLI. */
const LOCATION_FILE_NAME = "location.json";
const LOCATION_KEY = "configFile";
const HOME_MARK = "~";

export type ConfigLocationContext = UserConfigDirContext;

/** The folder of the CLI in the user's home: `<home>/.gitpagedocs` on every platform. */
export function cliHomeDir(context: ConfigLocationContext = {}): string {
  return resolveUserConfigDir(context);
}

/** Where the configuration file is until the user moves it. */
export function defaultConfigFile(context: ConfigLocationContext = {}): string {
  return path.join(cliHomeDir(context), CONFIG_FILE_NAME);
}

function locationFile(context: ConfigLocationContext): string {
  return path.join(cliHomeDir(context), LOCATION_FILE_NAME);
}

/**
 * A path as a person writes it: `~` is their home, which no shell expands in
 * an answer, and a relative path starts in `baseDir`.
 */
function writtenPath(written: string, baseDir: string, { homeDir = os.homedir() }: ConfigLocationContext): string {
  const [first] = written.split(/[\\/]/, 1);
  return first === HOME_MARK ? path.join(homeDir, written.slice(HOME_MARK.length)) : path.resolve(baseDir, written);
}

/** The file a folder or a file path names: the configuration file keeps its name wherever it is. */
export function configFileIn(target: string, baseDir: string, context: ConfigLocationContext = {}): string {
  const resolved = writtenPath(target, baseDir, context);
  return path.basename(resolved) === CONFIG_FILE_NAME ? resolved : path.join(resolved, CONFIG_FILE_NAME);
}

/** The path a note names; nothing when it was damaged. */
function notedPath(note: string): string | undefined {
  let written: unknown;
  try {
    written = JSON.parse(note);
  } catch {
    return undefined;
  }
  const moved = isSection(written) ? written[LOCATION_KEY] : undefined;
  return typeof moved === "string" && moved.trim() !== "" ? moved : undefined;
}

async function readMovedPath(context: ConfigLocationContext): Promise<string | undefined> {
  const file = locationFile(context);
  const note = await readTextIfPresent(file);
  if (note === undefined) return undefined;
  const moved = notedPath(note);
  if (moved === undefined) {
    throw new ConfigurationError(`${file} does not say where the configuration is. Delete it to use the default place, then run "gitpagedocs config path <folder>" to choose another.`);
  }
  return moved;
}

/** Where the configuration file is now. */
export async function currentConfigFile(context: ConfigLocationContext = {}): Promise<string> {
  return (await readMovedPath(context)) ?? defaultConfigFile(context);
}

/** Remembers where the configuration file is. The default place needs no note. */
export async function rememberConfigFile(filePath: string, context: ConfigLocationContext = {}): Promise<void> {
  const note = locationFile(context);
  if (filePath === defaultConfigFile(context)) {
    await fs.rm(note, { force: true });
    return;
  }
  await fs.mkdir(path.dirname(note), { recursive: true });
  await fs.writeFile(note, `${JSON.stringify({ [LOCATION_KEY]: filePath }, null, 2)}\n`, "utf-8");
}
