import type { ContainerMode, SiteConfig } from "@/entities/docs/model/types/site";

const PARAM = "containerMode";

function isContainerMode(value: unknown): value is ContainerMode {
  return value === "classic" || value === "modern";
}

export function resolveContainerMode(settings: SiteConfig["containerMode"], params: URLSearchParams): ContainerMode {
  const requested = params.get(PARAM);
  if (settings?.enabled === true && isContainerMode(requested)) return requested;
  return isContainerMode(settings?.defaultMode) ? settings.defaultMode : "classic";
}

export function selectContainerMode(value: string): void {
  if (!isContainerMode(value)) return;
  const url = new URL(window.location.href);
  url.searchParams.set(PARAM, value);
  window.history.replaceState(null, "", url);
}
