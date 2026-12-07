/** Clipboard API (secure contexts: HTTPS and localhost); false when it is unavailable or denied. */
export async function copyText(text: string): Promise<boolean> {
  if (!navigator.clipboard?.writeText) return false;
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/** Hands `text` to the browser as a file download. */
export function downloadTextFile(text: string, file: { name: string; mimeType: string }): void {
  const url = URL.createObjectURL(new Blob([text], { type: file.mimeType }));
  const link = document.createElement("a");
  link.href = url;
  link.download = file.name;
  link.rel = "noopener";
  link.click();
  // Revoke after the click has been handed to the browser.
  setTimeout(() => URL.revokeObjectURL(url), 0);
}
