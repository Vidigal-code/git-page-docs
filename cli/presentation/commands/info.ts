import { ValidationError } from "@gitpagedocs/tools";
// @ts-expect-error .mjs data module is type-less in this package.
import { DEFAULT_RENDERING_URL } from "../../builders/project-links.mjs";
import { buildInfoTopics, findInfoTopic, formatInfoTopics } from "../../settings/info-topics";
import { ProjectFoldersFile } from "../../settings/project-folders-file";
import { ProjectSettingsStore } from "../../settings/project-settings-store";
import { SiteConfigRepository } from "../../settings/site-config-file";
import type { CommandContext } from "./run-command";

const JSON_FLAG = "--json";

/**
 * `gitpagedocs info [topic] [--json]`: what the tool does and how this project
 * is set up, for a person or for a program that needs the same context.
 */
export async function runInfo(ctx: CommandContext): Promise<void> {
  const store = new ProjectSettingsStore({ projectDir: ctx.cwd });
  const settings = await store.read();
  const topics = buildInfoTopics({
    settings,
    settingsPath: (await store.locate())?.path ?? null,
    projectFile: (await new ProjectFoldersFile(ctx.cwd).read())?.file ?? null,
    siteConfigured: (await new SiteConfigRepository(ctx.cwd, settings.structure.docsDir).read()) !== null,
    officialSiteUrl: DEFAULT_RENDERING_URL as string,
  });

  const topicId = ctx.args.slice(1).find((arg) => !arg.startsWith("--"));
  const selected = topicId ? findInfoTopic(topics, topicId) : undefined;
  if (topicId && !selected) {
    throw new ValidationError(`Unknown topic "${topicId}". Topics: ${topics.map((topic) => topic.id).join(", ")}.`);
  }
  const shown = selected ? [selected] : topics;

  // eslint-disable-next-line no-console
  console.log(ctx.args.includes(JSON_FLAG) ? JSON.stringify({ topics: shown }, null, 2) : `\n${formatInfoTopics(shown)}\n`);
}
