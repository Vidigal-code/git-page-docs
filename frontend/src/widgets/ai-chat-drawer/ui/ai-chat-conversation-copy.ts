/**
 * @file ai-chat-conversation-copy.ts
 * @description English copy of the conversations and of their history: the fallback
 * when a langmenu key is missing, with the same text as the `en` bundle.
 */
export const AI_CHAT_CONVERSATION_FALLBACK = {
    aiChatNewChatBtn: 'New conversation',
    aiChatUntitledChat: 'Untitled conversation',
    aiChatTabsLabel: 'Open conversations',
    aiChatCloseChatBtn: 'Close conversation',
    aiChatHistoryTitle: 'Conversation history',
    aiChatHistorySearch: 'Search the conversations',
    aiChatHistoryEmpty: 'No conversation found.',
    aiChatHistoryToday: 'Today',
    aiChatHistoryYesterday: 'Yesterday',
    aiChatHistoryDeleteBtn: 'Delete conversation',
};

export type AiChatConversationLabels = Partial<typeof AI_CHAT_CONVERSATION_FALLBACK>;

/** The texts of the site, with the English ones in place of those it does not have. */
export function resolveConversationCopy(labels: AiChatConversationLabels): typeof AI_CHAT_CONVERSATION_FALLBACK {
    const keys = Object.keys(AI_CHAT_CONVERSATION_FALLBACK) as (keyof typeof AI_CHAT_CONVERSATION_FALLBACK)[];
    const entries = keys.map((key) => [key, labels[key] || AI_CHAT_CONVERSATION_FALLBACK[key]]);
    return Object.fromEntries(entries) as typeof AI_CHAT_CONVERSATION_FALLBACK;
}
