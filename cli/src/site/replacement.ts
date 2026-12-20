import { cp, mkdir, readdir, rm } from "node:fs/promises";
import path from "node:path";
import { toErrorMessage } from "@gitpagedocs/tools/errors";
import { CancelledError, UsageError, isMissingFileError } from "../errors";
import type { Prompter } from "../ui/prompter";
import type { ExistingVersion } from "./existing-site";
import { SITE_CONFIG_FILE } from "./site-config";

/** What writing a site over an existing one takes away. */
export interface Loss {
  /** Versions whose pages are written again. */
  rewritten: ExistingVersion[];
  /** Versions the site stops listing. */
  removed: ExistingVersion[];
  /**
   * Versions of the bundled documentation that give way to the one of the
   * project. They are replaced without a question, since the CLI writes them
   * again at any time, and copied as the others are: the person may have
   * written in their pages.
   */
  bundled: ExistingVersion[];
}

export const NO_LOSS: Readonly<Loss> = Object.freeze({ rewritten: [], removed: [], bundled: [] });

/** The settings of `config` that say how an existing documentation is replaced. */
export interface ReplacementRules {
  /** Replace without asking. */
  overwrite: boolean;
  /** Copy what is replaced before replacing it. */
  backup: boolean;
  /** Folder the copies of this project go to. */
  backupsDir: string;
  now: () => Date;
}

/** Who can agree to a replacement. */
export interface Consent {
  /** A person is at the terminal and questions are on. */
  canAsk: boolean;
  prompter: Prompter;
}

export interface ReplacementTarget {
  projectDir: string;
  /** Documentation folder, relative to the project. */
  docsFolder: string;
}

/** The copies of a project that are kept; older ones are deleted. */
const KEPT_BACKUPS = 5;
const NAMED_VERSIONS = 5;

function listed(versions: readonly ExistingVersion[]): string {
  const ids = versions.map((version) => version.id);
  const named = ids.slice(0, NAMED_VERSIONS).join(", ");
  return ids.length > NAMED_VERSIONS ? `${named} and ${ids.length - NAMED_VERSIONS} more` : named;
}

function plural(count: number, word: string): string {
  return count === 1 ? word : `${word}s`;
}

/** What the project loses, in words: "replaces version 1.0.0 and removes versions 0.9.0, 0.8.0". Nothing for what needs no question. */
export function describeLoss({ rewritten, removed }: Loss): string {
  const parts = [
    rewritten.length > 0 ? `replaces ${plural(rewritten.length, "version")} ${listed(rewritten)}` : "",
    removed.length > 0 ? `removes ${plural(removed.length, "version")} ${listed(removed)}` : "",
  ];
  return parts.filter(Boolean).join(" and ");
}

/** The versions whose folders are deleted. */
function replacedVersions({ rewritten, removed, bundled }: Loss): ExistingVersion[] {
  return [...rewritten, ...removed, ...bundled];
}

/** The name of a copy, made of its moment: `2026-12-19T17-30-05-123Z`. */
const COPY_NAME = /^\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}-\d{3}Z$/;

function copyName(moment: Date): string {
  return moment.toISOString().replaceAll(":", "-").replace(".", "-");
}

async function copyIfPresent(from: string, to: string): Promise<void> {
  try {
    await cp(from, to, { recursive: true });
  } catch (error) {
    if (!isMissingFileError(error)) throw error;
  }
}

/** Deletes the oldest copies. Anything else the person keeps in the folder stays. */
async function pruneBackups(backupsDir: string): Promise<void> {
  const copies = (await readdir(backupsDir)).filter((name) => COPY_NAME.test(name));
  // A copy is named after the moment it was made, so the names are in the order of time.
  copies.sort((first, second) => first.localeCompare(second));
  const outdated = copies.slice(0, Math.max(0, copies.length - KEPT_BACKUPS));
  await Promise.all(outdated.map((name) => rm(path.join(backupsDir, name), { recursive: true, force: true })));
}

/** Copies the site configuration and the folders of the versions that are lost; returns where to. */
async function backUp({ projectDir, docsFolder }: ReplacementTarget, loss: Loss, rules: ReplacementRules): Promise<string> {
  const destination = path.join(rules.backupsDir, copyName(rules.now()));
  await mkdir(destination, { recursive: true });
  const copied = [`${docsFolder}/${SITE_CONFIG_FILE}`, ...replacedVersions(loss).map((version) => version.folder)];
  for (const relativePath of copied) {
    await copyIfPresent(path.join(projectDir, relativePath), path.join(destination, relativePath));
  }
  await pruneBackups(rules.backupsDir);
  return destination;
}

/** Deletes the folder of a version. Only a folder inside the documentation folder is ever deleted. */
async function removeVersion({ projectDir, docsFolder }: ReplacementTarget, version: ExistingVersion): Promise<void> {
  if (!version.folder.startsWith(`${docsFolder}/`) || version.folder.includes("..")) return;
  await rm(path.join(projectDir, version.folder), { recursive: true, force: true });
}

/**
 * Makes room for a generation in a folder that already holds documentation.
 * Agreeing and replacing are separate steps, so a long generation asks before
 * it starts and replaces only when it has something to write.
 */
export class Replacement {
  constructor(
    private readonly target: ReplacementTarget,
    private readonly loss: Loss,
    private readonly rules: ReplacementRules,
  ) {}

  /**
   * Makes sure the replacement is wanted: the settings allow it, or the person
   * says yes. A no ends the command; where nobody can be asked it stops,
   * saying how to allow it.
   */
  async agree(consent: Consent): Promise<void> {
    const loss = describeLoss(this.loss);
    if (!loss || this.rules.overwrite) return;
    const what = `${this.target.docsFolder}/ already holds documentation: this run ${loss}.`;
    if (!consent.canAsk) {
      throw new UsageError(`${what} Allow it with "gitpagedocs config set config.overwrite true", or run the command in a terminal to be asked.`);
    }
    const kept = this.rules.backup ? " A copy is kept first." : "";
    if (!(await consent.prompter.confirm({ message: `${what}${kept} Continue?`, initialValue: false }))) throw new CancelledError();
  }

  /**
   * Copies what is replaced when backups are on, deletes the folders of those
   * versions and writes the new site in their place. Returns the folder of the
   * copy, when one was made; a failure after the copy says where it is.
   */
  async apply(write: () => Promise<void>): Promise<string | undefined> {
    const replaced = replacedVersions(this.loss);
    const backup = replaced.length > 0 && this.rules.backup ? await backUp(this.target, this.loss, this.rules) : undefined;
    try {
      for (const version of replaced) await removeVersion(this.target, version);
      await write();
    } catch (error) {
      if (!backup) throw error;
      throw new UsageError(`${toErrorMessage(error)}\nA copy of what was replaced is in ${backup}`, { cause: error });
    }
    return backup;
  }
}
