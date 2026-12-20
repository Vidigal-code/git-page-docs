import { ALL_PROVIDER_IDS, getProviderSpec } from "@gitpagedocs/tools/ai";
import type { AiProviderId } from "@gitpagedocs/tools/ports";
import { providerDisplayName, providerNeedsKey } from "../config/providers";
import type { CliContext } from "../context";
import { namedProvider } from "../flows/provider";

const DEFAULT_MARK = "  (default)";

function titleOf(id: AiProviderId): string {
  return `${providerDisplayName(id)} (${id})`;
}

function keyLine(id: AiProviderId): string {
  if (!providerNeedsKey(id)) return "not needed";
  const { envVars } = getProviderSpec(id);
  return `asked at each run, or read from ${envVars.join(" or ")}; never saved`;
}

function detailLines(id: AiProviderId): string[] {
  const spec = getProviderSpec(id);
  const capabilities = Object.entries(spec.capabilities).filter(([, offered]) => offered).map(([name]) => name);
  const rows: [string, string][] = [
    ["default model", spec.defaultModel],
    ["capabilities", capabilities.join(", ")],
    ["endpoint", spec.baseUrl || 'set it with "gitpagedocs config set project.baseUrl <address>"'],
    ["key", keyLine(id)],
    ["models", spec.models.map((model) => model.id).join(", ")],
  ];
  const width = Math.max(...rows.map(([name]) => name.length));
  return [`  ${titleOf(id)}`, ...rows.map(([name, value]) => `    ${name.padEnd(width)} : ${value}`)];
}

function listLines(): string[] {
  const rows = ALL_PROVIDER_IDS.map((id) => [id, providerDisplayName(id), getProviderSpec(id).defaultModel] as const);
  const idWidth = Math.max(...rows.map(([id]) => id.length));
  const nameWidth = Math.max(...rows.map(([, name]) => name.length));
  return [
    `  AI providers (${rows.length}):`,
    "",
    ...rows.map(([id, name, model]) => `    ${id.padEnd(idWidth)}  ${name.padEnd(nameWidth)}  ${model}`),
    "",
    "  Detail: gitpagedocs provider <id>",
  ];
}

/** `gitpagedocs provider [id]`: the providers the CLI talks to, or what one of them offers. */
export function runProvider(context: CliContext, written: string | undefined): void {
  const lines = written === undefined ? listLines() : detailLines(namedProvider(written));
  context.out.line(["", ...lines, ""].join("\n"));
}

function modelLines(id: AiProviderId): string[] {
  const spec = getProviderSpec(id);
  return [`  ${titleOf(id)}:`, ...spec.models.map((model) => `    - ${model.id}${model.id === spec.defaultModel ? DEFAULT_MARK : ""}`), ""];
}

/** `gitpagedocs models [provider]`: the models of one provider, or of all of them. Any other name the provider accepts can be set too. */
export function runModels(context: CliContext, written: string | undefined): void {
  const ids = written === undefined ? ALL_PROVIDER_IDS : [namedProvider(written)];
  context.out.line(["", ...ids.flatMap(modelLines)].join("\n").trimEnd());
  context.out.line();
}
