import type { JsonContextMedia } from "./document";
import { isWebAddress } from "./links";

/**
 * Where a reader opens what a page names by an id, or by the end of an
 * address, in each service that takes one. A service that is not here is
 * named by a whole address.
 */
const SERVICE_ADDRESSES: ReadonlyMap<string, (named: string) => string> = new Map([
  ["youtube", (id: string) => `https://www.youtube.com/watch?v=${id}`],
  ["vimeo", (id: string) => `https://vimeo.com/${id}`],
  ["soundcloud", (path: string) => `https://soundcloud.com/${path}`],
  ["deezer", (path: string) => `https://www.deezer.com/${path}`],
  ["tiktok", (path: string) => `https://www.tiktok.com/${path}`],
  ["bandcamp", (host: string) => `https://${host}`],
]);

const LEADING_SLASH = /^\.?\//;
const PARENT_FOLDER = "..";
/** Whether a text a page names is a whole address already. */
const isWholeAddress: (named: string) => boolean = isWebAddress;

/**
 * The address the site serves a file of the documentation at. Nothing where
 * the address of the site is unknown, or the path leaves the site.
 */
export function servedAddress(path: string, siteAddress: string | undefined): string | undefined {
  if (!siteAddress || path.split(/[\\/]/).includes(PARENT_FOLDER)) return undefined;
  const base = siteAddress.endsWith("/") ? siteAddress : `${siteAddress}/`;
  return `${base}${encodeURI(path.replace(LEADING_SLASH, ""))}`;
}

/**
 * What a page plays or shows, with the address a reader opens for it: an
 * address as it is written, what a service keeps by the id the page names,
 * and a file of the documentation where the site serves it.
 */
export function describeMedia(kind: string, named: string, siteAddress: string | undefined): JsonContextMedia {
  if (isWholeAddress(named)) return { kind, url: named };
  const inService = SERVICE_ADDRESSES.get(kind.toLowerCase());
  if (inService) return { kind, url: inService(named.replace(LEADING_SLASH, "")) };
  const url = servedAddress(named, siteAddress);
  return url ? { kind, file: named, url } : { kind, file: named };
}
