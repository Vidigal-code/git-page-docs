/**
 * @file ai-secure-storage.ts
 * @description Session-scoped, password-encrypted storage for AI API keys,
 * backed by the shared @gitpagedocs/tools vault (AES-256-GCM via Web Crypto).
 * The vault lives in sessionStorage: it is erased when the tab or the browser
 * closes, so a key is never left on the computer, and while the tab is open it
 * is only decryptable with the local password.
 *
 * The chat UI wires this behind a password prompt (one unlock per session).
 */
import { WebCryptoService } from '@gitpagedocs/tools/crypto/web';
import { EncryptedCredentialVault, WebStorageVaultStorage } from '@gitpagedocs/tools/security/web';
import type { WebStorageLike } from '@gitpagedocs/tools/cache/web';

const VAULT_STORAGE_KEY = 'gitpagedocs:vault';

/** Earlier versions persisted the vault in localStorage; it must not outlive the session. */
function removePersistedVault(): void {
    window.localStorage.removeItem(VAULT_STORAGE_KEY);
}

function resolveSessionStorage(injected?: WebStorageLike): WebStorageLike | null {
    if (injected) return injected;
    if (typeof window === 'undefined') return null;
    removePersistedVault();
    return window.sessionStorage as unknown as WebStorageLike;
}

export class AiSecureStorage {
    private readonly vault: EncryptedCredentialVault | null;
    /** Each operation reads the whole vault and writes it back, so they run one after the other. */
    private lastOperation: Promise<unknown> = Promise.resolve();

    constructor(storage?: WebStorageLike) {
        const backing = resolveSessionStorage(storage);
        this.vault = backing
            ? new EncryptedCredentialVault(new WebStorageVaultStorage(backing, VAULT_STORAGE_KEY), new WebCryptoService())
            : null;
    }

    private inOrder<T>(withoutVault: T, operation: (vault: EncryptedCredentialVault) => Promise<T>): Promise<T> {
        const { vault } = this;
        if (!vault) return Promise.resolve(withoutVault);
        const run = () => operation(vault);
        const result = this.lastOperation.then(run, run);
        this.lastOperation = result;
        return result;
    }

    /** True when a vault exists in this session (a password has been set). */
    isInitialized(): Promise<boolean> {
        return this.inOrder(false, (vault) => vault.isInitialized());
    }

    setPassword(password: string): Promise<void> {
        return this.inOrder(undefined, async (vault) => {
            if (!(await vault.isInitialized())) await vault.initialize(password);
        });
    }

    unlock(password: string): Promise<boolean> {
        return this.inOrder(false, (vault) => vault.unlock(password));
    }

    saveKey(password: string, provider: string, key: string): Promise<void> {
        return this.inOrder(undefined, (vault) => vault.setCredential(password, provider, key));
    }

    getKey(password: string, provider: string): Promise<string | undefined> {
        return this.inOrder<string | undefined>(undefined, (vault) => vault.getCredential(password, provider));
    }

    /** Names of what is saved, which are not encrypted. */
    listSaved(): Promise<readonly string[]> {
        return this.inOrder<readonly string[]>([], (vault) => vault.listProviders());
    }

    /**
     * Forgot-password reset: wipe the whole vault (all keys + the password
     * verifier) so the user can set a brand-new password. No password needed.
     */
    reset(): Promise<void> {
        return this.inOrder(undefined, (vault) => vault.reset());
    }
}
