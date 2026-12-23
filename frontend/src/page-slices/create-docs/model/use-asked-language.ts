"use client";

import { useSearchParams } from "next/navigation";
import { useIsHydrated } from "@/shared/lib/use-is-hydrated";

/** The name of the parameter of the address that names the language of the site. */
const LANGUAGE_PARAMETER = "lang";

/**
 * The language the address asks for; null when it names none. The page of the
 * studio is built ahead of its visits, with no address to read, so the address
 * counts once the browser has the page: until then the page is drawn as it was
 * built.
 */
export function useAskedLanguage(): string | null {
  const params = useSearchParams();
  return useIsHydrated() ? params.get(LANGUAGE_PARAMETER) : null;
}
