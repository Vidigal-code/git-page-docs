import { ConfigurationError } from "@gitpagedocs/tools/errors";
import { findEarlierSettings } from "../config/earlier-settings";
import { CONFIG_FILE_NAME, type GitPageDocsConfig, defaultConfig } from "../config/model";
import type { CliContext } from "../context";
import { UsageError } from "../errors";
import { type ProjectOptions, projectRun, siteFolders } from "../flows/project";
import { inspectSiteConfig } from "../site/existing-site";
import { STANDARD_FOLDERS, type SiteFolders } from "../site/folders";

/**
 * `absent` is something that is not there and is not needed yet; `noted` is
 * something the person should know about. Neither fails the check-up.
 */
type CheckState = "ok" | "failed" | "absent" | "noted";

interface Check {
  label: string;
  state: CheckState;
  /** What was found; the lines after the first are shown under it. */
  detail: string;
}

const MARKS: Record<CheckState, string> = { ok: "[ok]", failed: "[x]", absent: "[--]", noted: "[!]" };
const MARK_WIDTH = Math.max(...Object.values(MARKS).map((mark) => mark.length));
const REWRITE_ADVICE = 'write the site again with "gitpagedocs"';

/** Which Node runs the CLI. One that is too old never gets here: the launcher refuses it. */
const NODE_CHECK: Check = { label: "node", state: "ok", detail: process.version };

interface Probe {
  label: string;
  program: string;
  /** What a machine without the program means for the check-up. */
  missing: CheckState;
  neededFor: string;
}

function programCheck(context: CliContext, probe: Probe): Check {
  try {
    const [firstLine] = context.programs.capture(probe.program, ["--version"]).split("\n");
    return { label: probe.label, state: "ok", detail: firstLine.trim() };
  } catch {
    // The program is not installed, or cannot be run from this folder.
    return { label: probe.label, state: probe.missing, detail: `not found: ${probe.neededFor}` };
  }
}

async function configurationCheck(context: CliContext): Promise<{ config: GitPageDocsConfig; check: Check }> {
  const label = "configuration";
  if (!(await context.store.exists())) return { config: defaultConfig(), check: { label, state: "absent", detail: "not created yet: the defaults apply" } };
  try {
    const config = await context.store.load();
    return { config, check: { label, state: "ok", detail: await context.store.filePath() } };
  } catch (error) {
    if (!(error instanceof ConfigurationError)) throw error;
    return { config: defaultConfig(), check: { label, state: "failed", detail: error.message } };
  }
}

async function foldersCheck(context: CliContext, config: GitPageDocsConfig, options: ProjectOptions): Promise<{ folders: SiteFolders; check: Check }> {
  const label = "project folders";
  try {
    const folders = await siteFolders(context, projectRun(context, config, options), options);
    return { folders, check: { label, state: "ok", detail: `${folders.docsFolder}/ and ${folders.layoutsFolder}/` } };
  } catch (error) {
    if (!(error instanceof ConfigurationError || error instanceof UsageError)) throw error;
    return { folders: STANDARD_FOLDERS, check: { label, state: "failed", detail: error.message } };
  }
}

async function siteCheck(context: CliContext, docsFolder: string): Promise<Check> {
  const label = "site";
  const site = await inspectSiteConfig(context.cwd, docsFolder);
  if (!site) return { label, state: "absent", detail: 'not written yet: run "gitpagedocs"' };
  if (!site.readable) return { label, state: "failed", detail: `${site.file} cannot be read: ${REWRITE_ADVICE}` };
  if (site.outdatedKeys.length > 0) {
    return { label, state: "failed", detail: `${site.file} uses names of an earlier version (${site.outdatedKeys.join(", ")}): ${REWRITE_ADVICE}` };
  }
  return { label, state: "ok", detail: site.file };
}

/** The settings file an earlier version left at the root of the project; nothing when there is none. */
async function earlierSettingsCheck(context: CliContext, docsFolder: string): Promise<Check | undefined> {
  const fileInUse = await context.store.filePath();
  const earlier = await findEarlierSettings(context.cwd, fileInUse);
  if (!earlier) return undefined;
  const named = earlier.docsFolder;
  const lines = [
    `${CONFIG_FILE_NAME} in this folder is no longer read: the settings are now in ${fileInUse}`,
    ...(named && named !== docsFolder ? [`it named ${named}/ as the docs folder: keep it with "--output ${named}", or with outputDir in "gitpagedocs config"`] : []),
  ];
  return { label: "earlier settings", state: "noted", detail: lines.join("\n") };
}

function checkLines(check: Check, labelWidth: number): string[] {
  const [first, ...others] = check.detail.split("\n");
  const start = `  ${MARKS[check.state].padEnd(MARK_WIDTH)} ${check.label.padEnd(labelWidth)}  `;
  return [`${start}${first}`, ...others.map((line) => `${" ".repeat(start.length)}${line.trim()}`)];
}

/**
 * `gitpagedocs doctor`: checks what the CLI needs on this machine and in this
 * project. It ends with an error when something has to be put right.
 */
export async function runDoctor(context: CliContext, options: ProjectOptions): Promise<void> {
  const configuration = await configurationCheck(context);
  const folders = await foldersCheck(context, configuration.config, options);
  const earlierSettings = await earlierSettingsCheck(context, folders.folders.docsFolder);
  const checks: Check[] = [
    NODE_CHECK,
    programCheck(context, { label: "git", program: "git", missing: "failed", neededFor: "it is needed to publish the documentation" }),
    programCheck(context, { label: "gh (optional)", program: "gh", missing: "absent", neededFor: "it is only needed to set GitHub Pages up" }),
    configuration.check,
    folders.check,
    await siteCheck(context, folders.folders.docsFolder),
    ...(earlierSettings ? [earlierSettings] : []),
  ];
  const labelWidth = Math.max(...checks.map((check) => check.label.length));
  context.out.line(["", "  gitpagedocs doctor", "", ...checks.flatMap((check) => checkLines(check, labelWidth)), ""].join("\n"));
  const failed = checks.filter((check) => check.state === "failed").length;
  if (failed > 0) throw new UsageError(`${failed} ${failed === 1 ? "check needs" : "checks need"} attention.`);
  context.out.line("  All required checks passed.\n");
}
