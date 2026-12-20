import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { ConfigurationError } from "@gitpagedocs/tools/errors";
import type { CliContext } from "../context";
import { readPackageInfo } from "../package-info";
import { findPublished } from "./registry";
import { compareVersions } from "./versions";

const STATE_FILE = "update-check.json";
const HOURS_BETWEEN_LOOKUPS = 24;
const MS_PER_HOUR = 3_600_000;
/** Short, because the person is waiting for the prompt to come back. */
const LOOKUP_TIMEOUT_MS = 2_000;

/** Whether the registry was asked less than a day ago. */
async function wasAskedToday(file: string, now: Date): Promise<boolean> {
  try {
    const { checkedAt } = JSON.parse(await readFile(file, "utf-8")) as { checkedAt: string };
    const hours = (now.getTime() - Date.parse(checkedAt)) / MS_PER_HOUR;
    // A moment that lies ahead was noted before the clock was put back: it does not count.
    return hours >= 0 && hours < HOURS_BETWEEN_LOOKUPS;
  } catch {
    // No note yet, or one that cannot be read: the registry is asked.
    return false;
  }
}

/** Notes when the registry was asked, whatever it answered: one that cannot be reached is not waited for again at each command. */
async function noteLookup(file: string, now: Date): Promise<void> {
  try {
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, `${JSON.stringify({ checkedAt: now.toISOString() })}\n`, "utf-8");
  } catch {
    // A folder that cannot be written to must not fail the command that just ended: the next one asks the registry again.
  }
}

async function wantsNotice(context: CliContext): Promise<boolean> {
  try {
    return (await context.store.load()).config.autoUpdate;
  } catch (error) {
    // A configuration that cannot be read is reported by the commands that use it, not by this notice.
    if (error instanceof ConfigurationError) return false;
    throw error;
  }
}

/**
 * Tells a person at the terminal that a newer version was published, when
 * `config.autoUpdate` is on. The registry is asked, and the notice given, once
 * a day at most. It goes to the error output, so what a command printed stays
 * as it is.
 */
export async function tellAboutNewVersion(context: CliContext): Promise<void> {
  if (!context.terminal || !(await wantsNotice(context))) return;
  const file = path.join(context.homeDir, STATE_FILE);
  if (await wasAskedToday(file, context.now())) return;
  const { name } = await readPackageInfo(context.packageDir);
  const published = await findPublished(context, { packageName: name, timeoutMs: LOOKUP_TIMEOUT_MS });
  await noteLookup(file, context.now());
  if (published.status === "found" && compareVersions(published.version, context.version) > 0) {
    context.out.warn(`\n  gitpagedocs ${published.version} was published (this is ${context.version}): run "gitpagedocs update" to see how to install it.`);
  }
}
