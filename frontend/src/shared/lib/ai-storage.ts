/**
 * @file ai-storage.ts
 * @description Remembers the chosen "provider:model" in localStorage. API keys
 * never live here: they stay in the session-scoped encrypted vault (ai-secure-storage).
 */
const AI_PROVIDER_STORAGE = 'gitpagedocs_ai_provider';

/** Runs `access` on the store of the browser; nothing outside one, or in one that refuses its store. */
function withStore<Result>(access: (store: Storage) => Result): Result | null {
    if (typeof window === 'undefined') return null;
    try {
        return access(localStorage);
    } catch {
        // The choice is a convenience: a browser that keeps nothing starts on the default provider.
        return null;
    }
}

export const aiStorage = {
    saveProvider: (provider: string) => {
        withStore((store) => store.setItem(AI_PROVIDER_STORAGE, provider));
    },
    clearProvider: () => {
        withStore((store) => store.removeItem(AI_PROVIDER_STORAGE));
    },
    getProvider: () => withStore((store) => store.getItem(AI_PROVIDER_STORAGE)),
};
