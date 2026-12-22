import { existsSync } from "node:fs";
import path from "node:path";
import type { JsonContextReport } from "@gitpagedocs/tools/json-context";
import { layoutsArtifactPaths } from "../../generator.mjs";
import type { CliContext } from "../context";
import type { ExistingSite } from "../site/existing-site";
import { type DeclarationChange, FoldersDeclaration } from "../site/folders";
import { writeSiteJsonContext } from "../site/json-context";
import { type Loss, Replacement } from "../site/replacement";
import { SITE_CONFIG_FILE } from "../site/site-config";
import type { SiteTarget } from "../site/template-site";
import { publishedAddress, writtenContextLines } from "./json-context";
import { type ProjectRun, replacementRules } from "./project";

/** A site about to be written: where, over what, and what the project loses with it. */
export interface SitePlan {
  target: SiteTarget;
  /** What the folder holds now. */
  existing: ExistingSite | undefined;
  loss: Loss;
}

/** A site as a run left it. */
export interface WrittenSite extends Pick<SitePlan, "target" | "existing"> {
  /** The project already had layouts of its own. */
  hadLayouts: boolean;
  /** Folder of the copy of what was replaced, when one was made. */
  backup: string | undefined;
  /** What was done to the file that tells the site where the documentation is. */
  declaration: DeclarationChange;
  /** The JSON context written from the site: the whole documentation in one file for each language. */
  jsonContext: JsonContextReport;
}

/**
 * Settles, before anything is asked of a model or changed on disk, that the
 * site can be written: its folders can be declared, and what it replaces is
 * agreed on.
 */
export async function agreeOnSite(context: CliContext, run: ProjectRun, { target, loss }: SitePlan): Promise<Replacement> {
  const { projectDir, folders } = target;
  await new FoldersDeclaration(projectDir).readFor(folders);
  const replacement = new Replacement({ projectDir, docsFolder: folders.docsFolder }, loss, replacementRules(context, run));
  await replacement.agree({ canAsk: run.canAsk, prompter: context.prompter });
  return replacement;
}

/** Whether the project holds layouts of its own, where the site of the run looks for them. */
function hasLayouts({ projectDir, folders }: SiteTarget): boolean {
  return existsSync(path.join(projectDir, layoutsArtifactPaths(folders.layoutsFolder).config));
}

/**
 * Writes the site in place of what was agreed on, points the site to its
 * folders and writes its JSON context from the files as the run left them.
 */
export async function writeSite(context: CliContext, { target, existing }: SitePlan, replacement: Replacement, write: () => Promise<void>): Promise<WrittenSite> {
  const hadLayouts = hasLayouts(target);
  context.progress.start("Writing the site");
  try {
    const backup = await replacement.apply(write);
    const declaration = await new FoldersDeclaration(target.projectDir).declare(target.folders);
    const jsonContext = await writeSiteJsonContext(target.projectDir, target.folders, publishedAddress(target.repository, target.publishPath));
    return { target, existing, hadLayouts, backup, declaration, jsonContext };
  } finally {
    context.progress.stop();
  }
}

/** Tells what a run did to the project; `summary` says in one line what was written. */
export function reportSite({ out }: CliContext, { target, existing, hadLayouts, backup, declaration, jsonContext }: WrittenSite, summary: string): void {
  const { docsFolder, layoutsFolder } = target.folders;
  if (backup) out.line(`  Copy of what was replaced: ${backup}`);
  out.line(`  ${summary}`);
  if (target.localLayouts) out.line(hadLayouts ? `  ${layoutsFolder}/ already holds layouts: they were left as they are.` : `  Layouts written to ${layoutsFolder}/.`);
  if (declaration) out.line(`  ${declaration.file} ${declaration.change}: it tells the site where the documentation is.`);
  for (const line of writtenContextLines(jsonContext)) out.line(line);
  const configFile = `${docsFolder}/${SITE_CONFIG_FILE}`;
  const readBefore = existing?.config?.file ?? configFile;
  if (readBefore !== configFile) out.warn(`  The site now reads ${configFile}, written from ${readBefore}: the earlier file is no longer read and can be deleted.`);
}
