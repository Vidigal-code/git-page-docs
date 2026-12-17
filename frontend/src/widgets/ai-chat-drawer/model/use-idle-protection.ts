import type { AiChatSettings } from '@/entities/docs';
import { useInactivityLock } from '@/shared/lib/inactivity-lock';

interface IdleProtectionOptions {
    isOpen: boolean;
    isUnlocked: boolean;
    /** A reply being streamed counts as activity. */
    isAnswering: boolean;
    hasConversation: boolean;
    /** A key was saved, or only typed. */
    hasKey: boolean;
    settings: Pick<AiChatSettings, 'eraseOnLock' | 'autoLockSeconds'>;
    onErase: () => void;
    onLock: () => void;
}

/**
 * Erases or locks the chat at the end of the idle time.
 * What is to be erased is watched with the drawer closed too. A password alone protects nothing yet,
 * and the reader needs time to fetch the key. A locked chat left nothing readable on the page, so it
 * waits for the password as long as it takes.
 */
export function useIdleProtection(options: IdleProtectionOptions) {
    const { isOpen, isUnlocked, isAnswering, hasConversation, hasKey, settings, onErase, onLock } = options;
    const { eraseOnLock, autoLockSeconds } = settings;
    const hasDataToErase = hasConversation || (isUnlocked && hasKey);
    const isWatched = eraseOnLock ? hasDataToErase : isOpen && isUnlocked;
    return useInactivityLock({
        enabled: isWatched && !isAnswering,
        seconds: autoLockSeconds,
        onLock: eraseOnLock ? onErase : onLock,
    });
}
