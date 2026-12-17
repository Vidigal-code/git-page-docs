import type { AiSecureStorage } from '@/shared/lib/ai-secure-storage';
import { parseJsonSafely } from '@/shared/lib/parse-json-safely';
import type { Conversation, ConversationsState } from '../model/conversations';

/** Name of the conversations in the encrypted vault, next to the keys of the providers. */
export const ARCHIVE_ENTRY = 'gitpagedocs:conversations';

function withoutAttachments(conversation: Conversation): Conversation {
    return {
        ...conversation,
        draft: { ...conversation.draft, attachments: [] },
        messages: conversation.messages.map((message) => ({ ...message, attachments: undefined })),
    };
}

/** Encrypts the conversations with the password. Attachments stay out when the storage of the browser has no room for them. */
export async function saveConversations(vault: AiSecureStorage, password: string, state: ConversationsState): Promise<void> {
    try {
        await vault.saveKey(password, ARCHIVE_ENTRY, JSON.stringify(state));
    } catch {
        const lighter = { ...state, conversations: state.conversations.map(withoutAttachments) };
        await vault.saveKey(password, ARCHIVE_ENTRY, JSON.stringify(lighter));
    }
}

export async function loadConversations(vault: AiSecureStorage, password: string): Promise<ConversationsState | null> {
    const saved = await vault.getKey(password, ARCHIVE_ENTRY);
    return saved ? parseJsonSafely<ConversationsState>(saved) : null;
}
