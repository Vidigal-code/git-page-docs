import { trimTrailingSlashes } from "../../contracts/path-segments.mjs";
import type { CliContext } from "../context";

const DEFAULT_REGISTRY = "https://registry.npmjs.org";
const LATEST_TAG = "latest";
const NOT_FOUND = 404;

/** What the registry says about a package: its newest version, that it has none, or nothing at all. */
export type Published = { status: "found"; version: string } | { status: "missing" } | { status: "unreachable" };

export interface RegistryLookup {
  packageName: string;
  timeoutMs: number;
}

/** The registry npm is set to use, or the public one. */
function registryOf(env: NodeJS.ProcessEnv): string {
  return trimTrailingSlashes(env.npm_config_registry?.trim() || DEFAULT_REGISTRY);
}

async function versionIn(response: Response): Promise<string | undefined> {
  try {
    const { version } = (await response.json()) as { version?: unknown };
    return typeof version === "string" && version !== "" ? version : undefined;
  } catch {
    // Something between this machine and the registry answered with a page of its own.
    return undefined;
  }
}

/**
 * The newest published version of a package. A registry that cannot be
 * reached is an answer, not a failure: looking for an update never stops a
 * command.
 */
export async function findPublished(context: Pick<CliContext, "env" | "fetch">, lookup: RegistryLookup): Promise<Published> {
  const name = lookup.packageName.split("/").map(encodeURIComponent).join("/");
  let response: Response;
  try {
    response = await context.fetch(`${registryOf(context.env)}/${name}/${LATEST_TAG}`, {
      headers: { accept: "application/json" },
      signal: AbortSignal.timeout(lookup.timeoutMs),
    });
  } catch {
    // No network, a name that does not resolve, an answer that took too long.
    return { status: "unreachable" };
  }
  if (response.status === NOT_FOUND) return { status: "missing" };
  const version = response.ok ? await versionIn(response) : undefined;
  return version ? { status: "found", version } : { status: "unreachable" };
}
