"use client";

import { requestedJsonContext } from "@/features/json-context";
import { useShellHost } from "./shell-host";

/**
 * The JSON context an address asks this documentation for, by the name of its
 * file (`settings` is `site.jsonContext`). A page that hosts the documentation
 * edits it: there the address asks for no file.
 */
export function useJsonContextRequest(params: Pick<URLSearchParams, "get">, settings: unknown): string | undefined {
  const host = useShellHost();
  return host ? undefined : requestedJsonContext(params, settings);
}
