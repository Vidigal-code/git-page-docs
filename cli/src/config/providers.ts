import { ALL_PROVIDER_IDS, getProviderSpec } from "@gitpagedocs/tools/ai";
import type { AiProviderId } from "@gitpagedocs/tools/ports";

/** The product a provider is better known by, shown next to its name. */
const PRODUCT_NAMES: Partial<Record<AiProviderId, string>> = { anthropic: "Claude" };

/** The name a provider is shown and stored by, such as "Anthropic (Claude)" or "OpenAI". */
export function providerDisplayName(id: AiProviderId): string {
  const { label } = getProviderSpec(id);
  const product = PRODUCT_NAMES[id];
  return product ? `${label} (${product})` : label;
}

function sameText(first: string, second: string): boolean {
  return first.trim().toLowerCase() === second.trim().toLowerCase();
}

/** The provider a configuration names, by id, by name or by the name it is shown with. */
export function findProviderId(written: string): AiProviderId | undefined {
  return ALL_PROVIDER_IDS.find(
    (id) => sameText(written, id) || sameText(written, getProviderSpec(id).label) || sameText(written, providerDisplayName(id)),
  );
}

export interface ProviderChoice {
  id: AiProviderId;
  label: string;
}

export function listProviderChoices(): ProviderChoice[] {
  return ALL_PROVIDER_IDS.map((id) => ({ id, label: providerDisplayName(id) }));
}

/** A provider that answers without a key, such as a model running on this machine. */
export function providerNeedsKey(id: AiProviderId): boolean {
  return getProviderSpec(id).auth !== "none";
}
