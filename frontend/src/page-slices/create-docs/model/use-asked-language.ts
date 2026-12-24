"use client";

import { useSearchParams } from "next/navigation";
import { LANGUAGE_URL_PARAM } from "@/shared/config/constants";
import { useIsHydrated } from "@/shared/lib/use-is-hydrated";

/**
 * The language the address asks for; null when it names none. The page of the
 * studio is built ahead of its visits, with no address to read, so the address
 * counts once the browser has the page: until then the page is drawn as it was
 * built.
 */
export function useAskedLanguage(): string | null {
  const params = useSearchParams();
  return useIsHydrated() ? params.get(LANGUAGE_URL_PARAM) : null;
}
