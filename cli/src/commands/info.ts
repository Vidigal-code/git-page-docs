import { DEFAULT_RENDERING_URL } from "../../generator.mjs";
import { describeConfigKeys } from "../config/keys";
import { findProject } from "../config/resolve";
import type { CliContext } from "../context";
import { UsageError } from "../errors";
import { type ProjectOptions, openProject, siteFolders } from "../flows/project";
import { buildInfoTopics, formatInfoTopics } from "../info/topics";
import { inspectSiteConfig } from "../site/existing-site";
import { FoldersDeclaration } from "../site/folders";

export interface InfoOptions extends ProjectOptions {
  json?: boolean;
}

export interface InfoRequest {
  /** The one topic to show; all of them when left out. */
  topic?: string;
  /** One line for each command of the program. */
  commands: string[];
}

/**
 * `gitpagedocs info [topic] [--json]`: what the CLI does and how this project
 * is set up, for a person or for a program that needs the same context.
 */
export async function runInfo(context: CliContext, request: InfoRequest, options: InfoOptions): Promise<void> {
  const run = await openProject(context, options);
  const folders = await siteFolders(context, run, options);
  const topics = buildInfoTopics({
    configFile: await context.store.filePath(),
    configExists: await context.store.exists(),
    project: run.settings.project,
    hasEntry: findProject(run.config, run.settings.project) !== undefined,
    folders,
    declaredIn: (await new FoldersDeclaration(context.cwd).read())?.file,
    siteWritten: (await inspectSiteConfig(context.cwd, folders.docsFolder)) !== undefined,
    officialSiteUrl: DEFAULT_RENDERING_URL,
    commands: request.commands,
    settings: describeConfigKeys(),
  });
  const wanted = request.topic?.toLowerCase();
  const shown = wanted === undefined ? topics : topics.filter((topic) => topic.id === wanted);
  if (shown.length === 0) throw new UsageError(`Unknown topic "${request.topic}". Topics: ${topics.map((topic) => topic.id).join(", ")}.`);
  context.out.line(options.json ? JSON.stringify({ topics: shown }, null, 2) : `\n${formatInfoTopics(shown)}\n`);
}
