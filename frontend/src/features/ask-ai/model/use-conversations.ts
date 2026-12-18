import { useMemo, useReducer } from 'react';
import type { MultimodalAttachment } from '../api/llm-factory';
import {
    activeConversation,
    conversationsReducer,
    createConversation,
    createConversationsState,
    type ChatDraft,
    type ConversationsState,
    type UpdateMessages,
} from './conversations';

/** The conversations of the chat, kept only in the memory of the page. */
export function useConversations() {
    const [state, dispatch] = useReducer(conversationsReducer, undefined, createConversationsState);

    const actions = useMemo(() => ({
        start: () => dispatch({ type: 'started', blank: createConversation() }),
        open: (id: string) => dispatch({ type: 'opened', id }),
        close: (id: string) => dispatch({ type: 'closed', id, blank: createConversation() }),
        remove: (id: string) => dispatch({ type: 'deleted', id, blank: createConversation() }),
        changeDraft: (id: string, draft: Partial<ChatDraft>) => dispatch({ type: 'drafted', id, draft }),
        attach: (id: string, attachment: MultimodalAttachment) => dispatch({ type: 'attached', id, attachment }),
        chooseModel: (id: string, providerAndModel: string | undefined) => dispatch({ type: 'modelChosen', id, providerAndModel }),
        dropOwnModels: () => dispatch({ type: 'ownModelsDropped' }),
        updateMessages: (id: string, update: UpdateMessages) => dispatch({ type: 'messagesChanged', id, update, at: Date.now() }),
        restore: (saved: ConversationsState) => dispatch({ type: 'replaced', state: saved }),
        eraseAll: () => dispatch({ type: 'replaced', state: createConversationsState() }),
    }), []);

    return { state, active: activeConversation(state), ...actions };
}
