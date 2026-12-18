/**
 * @file conversations.ts
 * @description The conversations of the AI chat: which ones exist, which have a
 * tab and which one is on the screen. There is always one on the screen.
 */
import type { BaseChatMessage, MultimodalAttachment } from '../api/llm-factory';

export interface ChatMessage extends BaseChatMessage {
    id: string;
}

/** What the reader typed or attached and did not send yet. */
export interface ChatDraft {
    readonly text: string;
    readonly attachments: readonly MultimodalAttachment[];
}

export interface Conversation {
    readonly id: string;
    readonly messages: readonly ChatMessage[];
    readonly draft: ChatDraft;
    /** "provider:model" of this conversation alone; without it, the one chosen for all. */
    readonly providerAndModel?: string;
    /** Time of the last message, in milliseconds. */
    readonly updatedAt: number;
    /** It has a tab; a closed one is found in the history. */
    readonly isOpen: boolean;
}

export interface ConversationsState {
    readonly conversations: readonly Conversation[];
    readonly activeId: string;
}

export type UpdateMessages = (messages: readonly ChatMessage[]) => readonly ChatMessage[];

/** `blank` is the conversation to show when no other one is left to take the screen. */
export type ConversationsAction =
    | { type: 'started'; blank: Conversation }
    | { type: 'opened'; id: string }
    | { type: 'closed'; id: string; blank: Conversation }
    | { type: 'deleted'; id: string; blank: Conversation }
    | { type: 'drafted'; id: string; draft: Partial<ChatDraft> }
    | { type: 'attached'; id: string; attachment: MultimodalAttachment }
    /** Without a model, the conversation goes back to the one of all. */
    | { type: 'modelChosen'; id: string; providerAndModel: string | undefined }
    | { type: 'ownModelsDropped' }
    | { type: 'messagesChanged'; id: string; update: UpdateMessages; at: number }
    | { type: 'replaced'; state: ConversationsState };

const EMPTY_DRAFT: ChatDraft = { text: '', attachments: [] };
const TITLE_MAX_LENGTH = 60;

let createdIds = 0;

/** Unique in the page and between its reloads; `crypto.randomUUID` does not exist on a site without HTTPS. */
export function createId(): string {
    createdIds += 1;
    return `${Date.now()}-${createdIds}`;
}

export function createConversation(): Conversation {
    return { id: createId(), messages: [], draft: EMPTY_DRAFT, updatedAt: Date.now(), isOpen: true };
}

export function createConversationsState(): ConversationsState {
    const blank = createConversation();
    return { conversations: [blank], activeId: blank.id };
}

export function hasDraft({ draft }: Conversation): boolean {
    return draft.text !== '' || draft.attachments.length > 0;
}

function isBlank(conversation: Conversation): boolean {
    return conversation.messages.length === 0 && !hasDraft(conversation) && !conversation.providerAndModel;
}

export function activeConversation({ conversations, activeId }: ConversationsState): Conversation {
    return conversations.find(({ id }) => id === activeId) ?? conversations[0];
}

/** The beginning of the first question, or nothing while there is none. */
export function conversationTitle({ messages }: Conversation): string {
    const question = messages.find(({ role, content }) => role === 'user' && content.trim() !== '');
    const text = question?.content.trim().replace(/\s+/g, ' ') ?? '';
    return text.length > TITLE_MAX_LENGTH ? `${text.slice(0, TITLE_MAX_LENGTH).trimEnd()}…` : text;
}

/** Conversations with at least one message where every word of the search was said, the newest first. */
export function searchConversations(conversations: readonly Conversation[], search: string): Conversation[] {
    const words = search.toLocaleLowerCase().split(/\s+/).filter(Boolean);
    return conversations
        .filter(({ messages }) => {
            if (messages.length === 0) return false;
            const said = messages.map(({ content }) => content).join('\n').toLocaleLowerCase();
            return words.every((word) => said.includes(word));
        })
        .sort((a, b) => b.updatedAt - a.updatedAt);
}

function change(state: ConversationsState, id: string, patch: (conversation: Conversation) => Conversation): ConversationsState {
    return { ...state, conversations: state.conversations.map((item) => (item.id === id ? patch(item) : item)) };
}

/** Gives the screen to the tab next to the one that is gone, or to `blank` when it was the last one. */
function withoutTab(before: ConversationsState, after: readonly Conversation[], blank: Conversation): ConversationsState {
    if (after.some(({ id, isOpen }) => id === before.activeId && isOpen)) return { ...before, conversations: after };
    const position = before.conversations.filter(({ isOpen }) => isOpen).findIndex(({ id }) => id === before.activeId);
    const tabs = after.filter(({ isOpen }) => isOpen);
    const next = tabs[Math.min(position, tabs.length - 1)];
    return next ? { conversations: after, activeId: next.id } : { conversations: [...after, blank], activeId: blank.id };
}

function start(state: ConversationsState, blank: Conversation): ConversationsState {
    const unused = state.conversations.find((item) => item.isOpen && isBlank(item));
    if (unused) return { ...state, activeId: unused.id };
    return { conversations: [...state.conversations, blank], activeId: blank.id };
}

function close(state: ConversationsState, id: string, blank: Conversation): ConversationsState {
    const after = state.conversations
        .filter((item) => item.id !== id || item.messages.length > 0)
        .map((item) => (item.id === id ? { ...item, isOpen: false } : item));
    return withoutTab(state, after, blank);
}

export function conversationsReducer(state: ConversationsState, action: ConversationsAction): ConversationsState {
    switch (action.type) {
        case 'started':
            return start(state, action.blank);
        case 'opened':
            return { ...change(state, action.id, (item) => ({ ...item, isOpen: true })), activeId: action.id };
        case 'closed':
            return close(state, action.id, action.blank);
        case 'deleted':
            return withoutTab(state, state.conversations.filter(({ id }) => id !== action.id), action.blank);
        case 'drafted':
            return change(state, action.id, (item) => ({ ...item, draft: { ...item.draft, ...action.draft } }));
        case 'attached':
            return change(state, action.id, (item) => ({
                ...item,
                draft: { ...item.draft, attachments: [...item.draft.attachments, action.attachment] },
            }));
        case 'modelChosen':
            return change(state, action.id, (item) => ({ ...item, providerAndModel: action.providerAndModel }));
        case 'ownModelsDropped':
            return { ...state, conversations: state.conversations.map((item) => ({ ...item, providerAndModel: undefined })) };
        case 'messagesChanged':
            return change(state, action.id, (item) => ({ ...item, messages: action.update(item.messages), updatedAt: action.at }));
        case 'replaced':
            return action.state;
    }
}
