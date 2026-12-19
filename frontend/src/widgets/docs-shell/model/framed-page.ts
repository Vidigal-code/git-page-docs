import type { LoadedDocsData } from "@/entities/docs";
import { isSiteRepository } from "@/shared/lib/site-repository";

type DocsRepository = LoadedDocsData["activeRepository"];
type DocsSource = DocsRepository["source"];

/** A page of another address shown inside the documentation. */
export interface FramedPage {
  href: string;
  /** Whether it has the origin of this site. */
  sameOrigin: boolean;
}

const PAGE_PROTOCOLS = new Set(["http:", "https:"]);
const ISOLATED_SANDBOX = "allow-scripts allow-popups allow-popups-to-escape-sandbox";
/** What a page such as an API console needs to work as it does on its own. */
const PAGE_SANDBOX = `${ISOLATED_SANDBOX} allow-forms allow-modals allow-downloads`;

/**
 * The page an address names, or undefined when it is not one: only http and
 * https are pages, so an address that would run as a script is refused.
 */
export function resolveFramedPage(address: string | undefined, siteHref: string): FramedPage | undefined {
  const trimmed = address?.trim();
  if (!trimmed) return undefined;
  try {
    const page = new URL(trimmed, siteHref);
    if (!PAGE_PROTOCOLS.has(page.protocol) || !page.hostname) return undefined;
    return { href: page.href, sameOrigin: page.origin === new URL(siteHref).origin };
  } catch {
    return undefined;
  }
}

/**
 * Whose pages a documentation frames: of this site ("local"), or of a
 * repository the reader visits. The repository the site was built from is the
 * site itself, even when the site reads its documentation by its address, as a
 * published site does: any other repository stays a visited one.
 */
export function resolveFrameSource(repository: Pick<DocsRepository, "source" | "owner" | "repo">): DocsSource {
  return isSiteRepository(repository) ? "local" : repository.source;
}

/**
 * A page with the origin of this site can read its storage and use the session
 * of the reader, so one that a visited repository brings, inline or by an
 * address of this origin, is given no origin at all. A page of another origin
 * keeps its own, which the browser already holds apart from this site.
 */
export function resolveFrameSandbox(source: DocsSource, page: FramedPage | undefined): string {
  const trusted = source === "local" || (page !== undefined && !page.sameOrigin);
  return `${page ? PAGE_SANDBOX : ISOLATED_SANDBOX}${trusted ? " allow-same-origin" : ""}`;
}
