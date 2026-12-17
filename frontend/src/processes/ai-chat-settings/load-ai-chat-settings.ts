import { resolveAiChatSettings, type AiChatSettings, type GitPageDocsConfig } from "@/entities/docs";
import { loadRootConfig, resolveConfigPath } from "@/entities/docs/server";

/** Chat settings of the site being built, for pages outside the documentation; a site without a configuration uses the defaults. */
export async function loadAiChatSettings(): Promise<AiChatSettings> {
  const config = resolveConfigPath() ? await loadRootConfig<Partial<GitPageDocsConfig>>() : null;
  return resolveAiChatSettings(config?.site ?? {}, { source: "local" });
}
