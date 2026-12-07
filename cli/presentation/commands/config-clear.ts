import { resolveUserConfigDir } from "@gitpagedocs/tools";
import { AiConfigFileRepository } from "../../ai/infrastructure/ai-config-file";
import { ProjectSettingsStore } from "../../settings/project-settings-store";
import type { CommandContext } from "./run-command";

/**
 * `gitpagedocs config clear` — delete the stored `.gitpagedocsconfig` of the
 * project and of the per-user config directory (folders, provider, model and
 * scan paths), together with a key vault left by an earlier version.
 */
export async function runConfigClear(ctx: CommandContext): Promise<void> {
  const stored = await new AiConfigFileRepository({ configDir: resolveUserConfigDir() }).clear();
  const settings = await new ProjectSettingsStore({ projectDir: ctx.cwd }).clear();
  const removed = [...new Set([...stored, ...settings])];

  if (!removed.length) {
    // eslint-disable-next-line no-console
    console.log("\n  No stored .gitpagedocsconfig found - nothing to clear.\n");
    return;
  }

  // eslint-disable-next-line no-console
  console.log(["", "  Stored AI configuration removed:", ...removed.map((p) => `    - ${p}`), ""].join("\n"));
}
