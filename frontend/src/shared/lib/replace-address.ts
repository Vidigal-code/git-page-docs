/**
 * Changes the address of the entry of the history the reader is on, without
 * loading anything. A router that follows the history learns the address from
 * it and keeps what it wrote in the entry. While the page is being drawn for
 * the first time the router does not follow it yet, and what it wrote is put
 * back: without it the entry would be loaded again, or not drawn at all, when
 * the reader comes back to it.
 */
export function replaceAddress(address: string | URL): void {
  const kept: unknown = window.history.state;
  window.history.replaceState(null, "", address);
  if (window.history.state === null && kept !== null) window.history.replaceState(kept, "", address);
}
