import { DOC_VERSIONS, LAYOUTS, type VersionEntry, buildConfigArtifacts, buildRootConfig, createThemeTemplate, writeConfigOnlyOutput } from "../../generator.mjs";
import type { Repository } from "../publish/git";
import { type ExistingSite, type ExistingVersion, showsDocumentation } from "./existing-site";
import type { SiteFolders } from "./folders";
import { keepSettings, siteRepository } from "./kept-settings";
import { type Loss, NO_LOSS } from "./replacement";

/** Where a site is written and what it points to. */
export interface SiteTarget {
  projectDir: string;
  /** The folder of the installed package. */
  packageDir: string;
  folders: SiteFolders;
  /**
   * The layouts are generated in the project (`true`) or read from the official
   * ones (`false`). Left out when nobody chose: a site that is already there
   * goes on with the ones it has, and a new one reads the official ones.
   */
  localLayouts?: boolean;
  /** The GitHub repository the site is published from, when it is known. */
  repository?: Repository;
  /** Folder of the site the documentation is published under, when it is known; the root when left out. */
  publishPath?: string;
}

/** What tells an entry of the bundled documentation from one that was written for a project or changed by hand. */
const WRITTEN_BY_THE_GENERATOR: readonly (keyof VersionEntry)[] = ["path", "previewProject", "updateDate", "branch", "release", "commit"];

/**
 * Tells which versions of an existing site are the bundled documentation as
 * the generator writes it. Such a version is the CLI's own: it gives way to
 * the documentation of the project without asking. One with the same number
 * that was written for a project, or changed by hand, is not.
 */
export function bundledVersions(): (version: ExistingVersion) => boolean {
  const shipped = new Map(buildRootConfig().versionControl.versions.map((entry) => [entry.id, entry]));
  return ({ id, entry }) => {
    const bundled = shipped.get(id);
    return bundled !== undefined && entry !== undefined && WRITTEN_BY_THE_GENERATOR.every((key) => entry[key] === bundled[key]);
  };
}

/**
 * What the starting site takes from a folder that already holds something. A
 * documentation the site can show stays as it is. Versions it cannot show, in
 * an earlier format or listed by no configuration, give way to the bundled
 * ones: one with a number those also use is written again, the others are
 * removed.
 */
export function templateLoss(existing: ExistingSite | undefined): Loss {
  if (!existing || showsDocumentation(existing)) return NO_LOSS;
  const shipped = ({ id }: ExistingVersion): boolean => DOC_VERSIONS.includes(id);
  return { rewritten: existing.versions.filter(shipped), removed: existing.versions.filter((version) => !shipped(version)), bundled: [] };
}

/**
 * Writes the starting site: the configuration, the UI strings of each
 * language, the icon and the bundled documentation, which shows every kind of
 * page the site renders. A site that already shows a documentation keeps it,
 * with its settings, its texts and its icon: only the links and the layouts
 * of the run reach it, and the files it lacks.
 */
export async function writeTemplateSite({ projectDir, packageDir, folders, localLayouts, repository }: SiteTarget, existing?: ExistingSite): Promise<void> {
  const writtenFor = siteRepository(repository, existing);
  const artifacts = buildConfigArtifacts({
    useLocalLayoutConfig: localLayouts,
    layoutsDir: folders.layoutsFolder,
    githubOwner: writtenFor?.owner,
    githubRepo: writtenFor?.repo,
    root: projectDir,
  });
  const writesVersions = !showsDocumentation(existing);
  const rootConfig = keepSettings(artifacts.rootConfig, existing, { versions: writesVersions, languages: false, layouts: localLayouts !== undefined });
  await writeConfigOnlyOutput({
    root: projectDir,
    pkgRoot: packageDir,
    outputDir: folders.docsFolder,
    layoutsDir: folders.layoutsFolder,
    artifacts: { ...artifacts, rootConfig, versionConfigs: writesVersions ? artifacts.versionConfigs : {} },
    useLocalLayoutConfig: localLayouts ?? false,
    layouts: LAYOUTS,
    createThemeTemplate,
  });
}
