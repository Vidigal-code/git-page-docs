import type { AiConfigFileRepository } from "../infrastructure/ai-config-file";

/**
 * Deletes API keys that earlier versions kept on disk and reports each cleaned
 * path, so a key typed in the past stops living in the user's config directory.
 */
export async function purgeStoredKeys(
  configRepo: Pick<AiConfigFileRepository, "purgeStoredSecrets">,
  onInfo: (message: string) => void,
): Promise<void> {
  for (const cleanedPath of await configRepo.purgeStoredSecrets()) {
    onInfo(`[gitpagedocs:ai] Removed an API key stored by an earlier version: ${cleanedPath}`);
  }
}
