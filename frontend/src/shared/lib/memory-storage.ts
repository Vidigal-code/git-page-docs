import type { WebStorageLike } from '@gitpagedocs/tools/cache/web';

/** Storage that lives only in the memory of the page: nothing is written to the browser, and a reload erases it. */
export function createMemoryStorage(): WebStorageLike {
    const entries = new Map<string, string>();
    return {
        getItem: (key) => entries.get(key) ?? null,
        setItem: (key, value) => {
            entries.set(key, value);
        },
        removeItem: (key) => {
            entries.delete(key);
        },
        key: (index) => [...entries.keys()][index] ?? null,
        get length() {
            return entries.size;
        },
    };
}
