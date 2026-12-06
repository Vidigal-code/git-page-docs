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

    constructor(storage?: WebStorageLike) {
        const backing = resolveSessionStorage(storage);
        this.vault = backing
            ? new EncryptedCredentialVault(new WebStorageVaultStorage(backing, VAULT_STORAGE_KEY), new WebCryptoService())
            : null;
    }

    /** True when a vault exists in this session (a password has been set). */
    async isInitialized(): Promise<boolean> {
        return this.vault ? this.vault.isInitialized() : false;
    }

    async setPassword(password: string): Promise<void> {
        if (this.vault && !(await this.vault.isInitialized())) {
            await this.vault.initialize(password);
        }
    }

    async unlock(password: string): Promise<boolean> {
        return this.vault ? this.vault.unlock(password) : false;
    }

    async saveKey(password: string, provider: string, key: string): Promise<void> {
        if (this.vault) await this.vault.setCredential(password, provider, key);
    }

    async getKey(password: string, provider: string): Promise<string | undefined> {
        return this.vault ? this.vault.getCredential(password, provider) : undefined;
    }

    /** Remove a single provider's key from the vault (used by "Clear Data"). */
    async removeKey(password: string, provider: string): Promise<void> {
        if (this.vault) await this.vault.removeCredential(password, provider);
    }

    /**
     * Forgot-password reset: wipe the whole vault (all keys + the password
     * verifier) so the user can set a brand-new password. No password needed.
     */
    async reset(): Promise<void> {
        if (this.vault) await this.vault.reset();
    }

}

export const aiSecureStorage = new AiSecureStorage();
