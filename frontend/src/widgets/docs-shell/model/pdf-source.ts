const LOCAL_URL_BASE = "https://pdf.local.invalid";
const HTTP_PROTOCOLS = new Set(["https:", "http:"]);
const DEFAULT_PDF_FILENAME = "document.pdf";
/** What the address a page gives a file it keeps starts with, before the origin of the page. */
const KEPT_FILE_SCHEME = "blob:";

const isKeptFile = (source: string): boolean => source.toLowerCase().startsWith(KEPT_FILE_SCHEME);

/**
 * Accepts resolved HTTP(S) assets, site-relative paths without protocol-relative
 * URLs, and the address a page of an HTTP(S) origin gives a file it keeps.
 */
export function resolvePdfSource(source: string): string | undefined {
  const value = source.trim();
  const isKept = isKeptFile(value);
  const address = isKept ? value.slice(KEPT_FILE_SCHEME.length) : value;
  const isLocal = !isKept && address.startsWith("/") && !address.startsWith("//");
  if (!address || value.includes("\\") || (!isLocal && !/^https?:\/\//i.test(address))) return undefined;
  try {
    const url = new URL(address, LOCAL_URL_BASE);
    if (!HTTP_PROTOCOLS.has(url.protocol) || url.username || url.password) return undefined;
    if (isKept) return value;
    return isLocal ? `${url.pathname}${url.search}${url.hash}` : url.href;
  } catch {
    return undefined;
  }
}

export function pdfFileName(source: string): string {
  // The address of a file the page keeps says nothing of the name of the file.
  if (isKeptFile(source.trim())) return DEFAULT_PDF_FILENAME;
  try {
    const basename = new URL(source, LOCAL_URL_BASE).pathname.split("/").at(-1);
    const name = decodeURIComponent(basename ?? "").replace(/[^\p{L}\p{N}._-]+/gu, "_");
    if (!name) return DEFAULT_PDF_FILENAME;
    return /\.pdf$/i.test(name) ? name : `${name}.pdf`;
  } catch {
    return DEFAULT_PDF_FILENAME;
  }
}
