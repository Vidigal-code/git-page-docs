const DOWNLOAD_TIMEOUT_MS = 60_000;

/** Hands a blob to the browser as a file with the given name. */
function saveBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.rel = "noopener";
  link.click();
  // Revoke after the click has been handed to the browser.
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

/**
 * Downloads the file at `url` and saves it as `fileName`. The file is fetched
 * first because the browser ignores the `download` attribute of a link to
 * another site, where it would open a text or an image instead of saving it.
 * Returns false when the file cannot be fetched from this page (the server
 * does not allow it, or it did not answer in time).
 */
export async function downloadFile(url: string, fileName: string, fetchFile: typeof fetch = fetch): Promise<boolean> {
  try {
    const response = await fetchFile(url, { signal: AbortSignal.timeout(DOWNLOAD_TIMEOUT_MS) });
    if (!response.ok) return false;
    saveBlob(await response.blob(), fileName);
    return true;
  } catch {
    return false;
  }
}
