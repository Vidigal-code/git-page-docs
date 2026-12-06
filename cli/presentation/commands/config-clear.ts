import { AiConfigFileRepository } from "../../ai/infrastructure/ai-config-file";
import type { CommandContext } from "./run-command";

/**
 * `gitpagedocs config clear` — delete the stored `.gitpagedocsconfig` from the
 * per-user config directory (provider, model and scan paths), together with a
 * key vault left by an earlier version.
 */
export async function runConfigClear(_ctx: CommandContext): Promise<void> {
  const removed = await new AiConfigFileRepository().clear();

  if (!removed.length) {
    // eslint-disable-next-line no-console
    console.log("\n  No stored .gitpagedocsconfig found - nothing to clear.\n");
    return;
  }

  // eslint-disable-next-line no-console
  console.log(["", "  Stored AI configuration removed:", ...removed.map((p) => `    - ${p}`), ""].join("\n"));
}
