import { StudioError, type Project } from "./project";

/** Where the browser keeps the documentation that is being written, between visits. */
const DATABASE = "gitpagedocs-studio";
const STORE = "documentation";
const CURRENT = "current";

function request<Result>(pending: IDBRequest<Result>): Promise<Result> {
  return new Promise((resolve, reject) => {
    pending.onsuccess = () => resolve(pending.result);
    pending.onerror = () => reject(new StudioError("storage", pending.error?.message));
  });
}

function open(): Promise<IDBDatabase> {
  if (typeof indexedDB === "undefined") return Promise.reject(new StudioError("storage"));
  const opening = indexedDB.open(DATABASE, 1);
  opening.onupgradeneeded = () => opening.result.createObjectStore(STORE);
  return request(opening);
}

/** Whether what the browser kept is a documentation: files of text or of bytes, by their path. */
function isProject(value: unknown): value is Project {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    && Object.values(value).every(body => typeof body === "string" || body instanceof Uint8Array);
}

/**
 * Asks one thing of the store and answers once the browser is done with it. A
 * writing that was accepted can still be undone, when no room is left for it:
 * only the end of its transaction says that it was kept.
 */
async function inStore<Result>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<Result>): Promise<Result> {
  const database = await open();
  try {
    const transaction = database.transaction(STORE, mode);
    const pending = run(transaction.objectStore(STORE));
    return await new Promise<Result>((resolve, reject) => {
      transaction.oncomplete = () => resolve(pending.result);
      transaction.onabort = () => reject(new StudioError("storage", (transaction.error ?? pending.error)?.message));
    });
  } finally {
    database.close();
  }
}

/** The documentation that was being written in this browser; null when there is none. */
export async function readStoredProject(): Promise<Project | null> {
  const stored: unknown = await inStore("readonly", store => store.get(CURRENT));
  return isProject(stored) ? stored : null;
}

/** Keeps the documentation that is being written, or forgets it when there is none to keep. */
export async function storeProject(files: Project | null): Promise<void> {
  if (files) await inStore("readwrite", store => store.put(files, CURRENT));
  else await inStore("readwrite", store => store.delete(CURRENT));
}
