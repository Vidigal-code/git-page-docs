import { usePathname, useSearchParams } from "next/navigation";
import type { HomeAction, LanguageCode } from "@/entities/docs";
import { toFullPath } from "@/shared/lib/base-path";
import { buildPageHref } from "./standalone-view";

/** Where an entry of a cover goes: a page of the documentation or a web address. */
export type HomeTarget = Pick<HomeAction, "route" | "url">;
/** The address of a target; nothing for an entry that goes nowhere. */
export type HomeHrefResolver = (target: HomeTarget) => string | undefined;

/** Resolves where the entries of a cover go: a page opens in the language of the reader, keeping what the address already says. */
export function useHomeHref(language: LanguageCode): HomeHrefResolver {
  const path = toFullPath(usePathname() ?? "/");
  const searchParams = useSearchParams();
  return ({ route, url }) => (route === undefined ? url : buildPageHref(path, new URLSearchParams(searchParams?.toString()), { pageId: route, language }));
}
