import { askPassword } from "../../presentation/ui/clack";
import type { ApiKeyPrompt } from "../application/session-api-key";

/** Masked terminal prompt: the key is not echoed and is kept for this run only. */
export const clackApiKeyPrompt: ApiKeyPrompt = (providerLabel) =>
  askPassword({
    message: `${providerLabel} API key (hidden, used for this run only, never saved):`,
    validate: (value) => (value.trim() ? undefined : "Required field"),
  });
