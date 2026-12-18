/**
 * The address of a link as a reader recognizes it: its host and its path,
 * without the protocol, the query or a lone trailing slash.
 */
export function linkAddressLabel(url: string): string {
  if (!URL.canParse(url)) return url;
  const { host, pathname } = new URL(url);
  return `${host}${pathname === "/" ? "" : pathname}`;
}
