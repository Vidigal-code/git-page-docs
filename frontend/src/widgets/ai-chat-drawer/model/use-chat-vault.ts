import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ARCHIVE_ENTRY, loadConversations, saveConversations } from '../../../features/ask-ai/api/conversation-archive';
import type { ConversationsState } from '../../../features/ask-ai/model/conversations';
import { AiSecureStorage } from '../../../shared/lib/ai-secure-storage';
import { createMemoryStorage } from '../../../shared/lib/memory-storage';

export type VaultState = 'loading' | 'create' | 'locked' | 'unlocked';

export type UnlockResult =
    | { outcome: 'wrongPassword' }
    /** The vault was erased while the password was being checked. */
    | { outcome: 'cancelled' }
    /** `saved` is null when the vault holds no conversation. */
    | { outcome: 'unlocked'; saved: ConversationsState | null };

/** The vault as it is while nobody knows the password. */
type ClosedState = Extract<VaultState, 'create' | 'locked'>;

interface UseChatVaultOptions {
    /** The vault then lives in memory and leaves nothing behind when the page closes or reloads. */
    eraseOnLock: boolean;
    isOpen: boolean;
}

/** The encrypted keys and conversations of the chat, and the password, which lives only in memory while the chat is unlocked. */
export function useChatVault({ eraseOnLock, isOpen }: UseChatVaultOptions) {
    const vault = useMemo(() => new AiSecureStorage(eraseOnLock ? createMemoryStorage() : undefined), [eraseOnLock]);
    const [vaultState, setVaultState] = useState<VaultState>('loading');
    const [password, setPassword] = useState<string | null>(null);
    const [savedProviders, setSavedProviders] = useState<readonly string[]>([]);

    /** Changes when the vault is closed, so that an unlock that was under way knows it came too late. */
    const sessionRef = useRef(0);

    const refreshSavedProviders = useCallback(async () => {
        const saved = await vault.listSaved();
        setSavedProviders(saved.filter((name) => name !== ARCHIVE_ENTRY));
    }, [vault]);

    useEffect(() => {
        if (!isOpen || password) return undefined;
        let ignore = false;
        void vault.isInitialized().then((isInitialized) => {
            if (!ignore) setVaultState(isInitialized ? 'locked' : 'create');
        });
        return () => {
            ignore = true;
        };
    }, [isOpen, password, vault]);

    const close = useCallback((next: ClosedState) => {
        sessionRef.current += 1;
        setPassword(null);
        setSavedProviders([]);
        setVaultState(next);
    }, []);

    /** The first password creates the vault; afterwards only that one opens it. */
    const unlock = useCallback(async (typed: string): Promise<UnlockResult> => {
        const session = sessionRef.current;
        if (!(await vault.isInitialized())) await vault.setPassword(typed);
        else if (!(await vault.unlock(typed))) return { outcome: 'wrongPassword' };
        const saved = await loadConversations(vault, typed);
        if (session !== sessionRef.current) return { outcome: 'cancelled' };
        await refreshSavedProviders();
        if (session !== sessionRef.current) return { outcome: 'cancelled' };
        setPassword(typed);
        setVaultState('unlocked');
        return { outcome: 'unlocked', saved };
    }, [refreshSavedProviders, vault]);

    const save = useCallback(async (conversations: ConversationsState) => {
        if (password) await saveConversations(vault, password, conversations);
    }, [password, vault]);

    /** Encrypts the conversations and forgets the password. */
    const lock = useCallback((conversations: ConversationsState) => {
        void save(conversations);
        close('locked');
    }, [close, save]);

    const erase = useCallback(() => {
        void vault.reset();
        close('create');
    }, [close, vault]);

    const saveKey = useCallback(async (provider: string, key: string) => {
        if (!password) return;
        await vault.saveKey(password, provider, key);
        await refreshSavedProviders();
    }, [password, refreshSavedProviders, vault]);

    const readKey = useCallback(
        async (provider: string) => (password ? vault.getKey(password, provider) : undefined),
        [password, vault],
    );

    return { vaultState, savedProviders, unlock, save, lock, erase, saveKey, readKey };
}
