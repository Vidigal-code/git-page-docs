import type { AiProviderId } from "@gitpagedocs/tools/ports";
import type { ModelChoice } from "../ai/connect";
import type { DocumentationSettings } from "../config/model";
import { findProviderId, listProviderChoices, providerDisplayName } from "../config/providers";
import type { CliContext } from "../context";
import { UsageError } from "../errors";
import { type ProjectRun, rememberForProject } from "./project";

/** What the command line says about the model of a run. */
export interface ModelOptions {
  provider?: string;
  model?: string;
}

export function providerChoices(): { value: AiProviderId; label: string }[] {
  return listProviderChoices().map(({ id, label }) => ({ value: id, label }));
}

/** The provider a person named, by id or by name; the command stops on a name the CLI does not know. */
export function namedProvider(written: string, source = ""): AiProviderId {
  const id = findProviderId(written);
  if (!id) throw new UsageError(`${source}"${written}" is not a provider the CLI knows: run "gitpagedocs provider" to list them.`);
  return id;
}

/** The provider a run names on the command line. */
export function providerOption(written: string | undefined): AiProviderId | undefined {
  return written === undefined ? undefined : namedProvider(written, "--provider ");
}

/** Whether the model and the endpoint that are saved are the ones of a provider: they are when no provider is saved with them. */
function areSavedFor(providerId: AiProviderId | undefined, saved: AiProviderId | undefined): boolean {
  return saved === undefined || saved === providerId;
}

/**
 * The model of a provider for this run: the one of the command line, or the
 * one saved for that same provider, with the endpoint saved for it. The key of
 * a provider is never sent to the endpoint of another.
 */
export function modelFor(providerId: AiProviderId, { settings }: ProjectRun, options: ModelOptions): ModelChoice {
  const saved = areSavedFor(providerId, settings.providerId) ? settings : undefined;
  return { providerId, model: options.model ?? saved?.model, baseUrl: saved?.baseUrl };
}

/** How the provider a person chose is saved: the model and the endpoint that were saved for another one go away. */
export function providerChange(providerId: AiProviderId | undefined, saved: AiProviderId | undefined): DocumentationSettings {
  const provider = providerId && providerDisplayName(providerId);
  return areSavedFor(providerId, saved) ? { provider } : { provider, model: undefined, baseUrl: undefined };
}

/**
 * The provider and model of a run: the ones of the command line, then the
 * ones saved for the project. A project without a provider is asked for one,
 * which is saved; where nobody can answer the command stops.
 */
export async function chooseModel(context: CliContext, run: ProjectRun, options: ModelOptions): Promise<ModelChoice> {
  const known = providerOption(options.provider) ?? run.settings.providerId;
  if (known) return modelFor(known, run, options);
  if (!run.canAsk) {
    throw new UsageError(`No AI provider is set for ${run.settings.project}: run "gitpagedocs ai" in a terminal, or "gitpagedocs config set project.provider <name>".`);
  }
  const chosen = await context.prompter.select({ message: "AI provider:", choices: providerChoices() });
  await rememberForProject(context, run, providerChange(chosen, undefined));
  return modelFor(chosen, run, options);
}
