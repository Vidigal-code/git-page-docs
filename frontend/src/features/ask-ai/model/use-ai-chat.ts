import { useState, useRef, useCallback } from 'react';
import { acceptsAudio } from '@/shared/config/ai-config';
import { startStallTimer } from '@/shared/lib/stall-timer';
import { getLlmService, BaseChatMessage, LlmCredentials, MultimodalAttachment } from '../api/llm-factory';
import { createId, type ChatMessage, type Conversation, type UpdateMessages } from './conversations';

/** Credentials + provider the resolver hands back at send time. Returning
 * null means "locked or no key for this provider" → the chat surfaces the
 * same auth error as a 401 instead of calling the provider. */
export interface ResolvedChatCredentials extends LlmCredentials {
    providerAndModel: string;
}

export type ResolveChatCredentials = () => Promise<ResolvedChatCredentials | null>;

/** Appends `text` to the message with `id`, leaving every other message untouched. */
function appendToMessage(messages: readonly ChatMessage[], id: string, text: string): ChatMessage[] {
    return messages.map(m => m.id === id ? { ...m, content: m.content + text } : m);
}

/** Closes every error line: the reader can always simply try again. */
function retryHint(labels?: any): string {
    return labels?.aiChatRetryHint || 'Try again!';
}

/** Maps a failed completion to the label rendered inline in the reply. */
function describeChatError(error: any, labels?: any): string | undefined {
    const generic = labels?.aiChatErrorGeneric || "Generic Error";
    if (error?.name !== 'LlmError') return generic;

    const status = error.statusCode;
    if (status === 0) return labels?.aiChatErrorNetwork || error.message;
    if (status === 401 || status === 403) return labels?.aiChatError401;
    if (status === 429) return labels?.aiChatError429;
    if (status && status >= 500) return labels?.aiChatError500;
    if (status) return labels?.aiChatErrorGeneric;
    return generic;
}

/** Not so for a reply cancelled before its first word, which some providers refuse. */
function hasContent({ content, attachments = [] }: BaseChatMessage): boolean {
    return content.trim() !== '' || attachments.length > 0;
}

/** What was said so far, as the AI that answers now can receive it: another one may have heard an audio. */
function readableHistory(history: readonly ChatMessage[], providerAndModel: string): BaseChatMessage[] {
    const canHear = acceptsAudio(providerAndModel);
    return history
        .map(({ role, content, attachments }) => ({ role, content, attachments: attachments?.filter(({ type }) => canHear || type !== 'audio') }))
        .filter(hasContent);
}

/** History + (one) system prompt + the new user turn, in provider order. */
function buildContextMessages(
    history: BaseChatMessage[],
    systemContext: string | undefined,
    content: string,
    attachments?: MultimodalAttachment[],
): BaseChatMessage[] {
    const contextMsg = [...history];

    if (systemContext && !contextMsg.some(m => m.role === 'system')) {
        contextMsg.unshift({ role: 'system', content: systemContext, attachments: undefined });
    }

    contextMsg.push({ role: 'user', content, attachments });
    return contextMsg;
}

export interface UseAiChatOptions {
    /** The conversation on the screen, the one a question is sent in. */
    conversation: Pick<Conversation, 'id' | 'messages'>;
    updateMessages: (conversationId: string, update: UpdateMessages) => void;
    /** Decrypts the credentials at send time (the drawer reads them from the vault). */
    resolveCredentials: ResolveChatCredentials;
    systemContext?: string;
    labels?: any;
    /** Nobody is signed in, or the credentials were refused. */
    onUnauthorized?: () => void;
}

const UNAUTHORIZED_STATUSES: ReadonlySet<number> = new Set([401, 403]);

export function useAiChat({ conversation, updateMessages, resolveCredentials, systemContext, labels, onUnauthorized }: UseAiChatOptions) {
    const { id: conversationId, messages } = conversation;
    /** Conversations waiting for an answer: each one has its own request. */
    const [pendingIds, setPendingIds] = useState<ReadonlySet<string>>(new Set());
    const requestsRef = useRef(new Map<string, AbortController>());

    const endRequest = useCallback((id: string) => {
        requestsRef.current.delete(id);
        setPendingIds(prev => new Set([...prev].filter(pendingId => pendingId !== id)));
    }, []);

    const sendMessage = useCallback(async (content: string, attachments?: MultimodalAttachment[]) => {
        if (!content.trim() && (!attachments || attachments.length === 0)) return;

        const question: ChatMessage = { id: createId(), role: 'user', content, attachments };
        const reply: ChatMessage = { id: createId(), role: 'assistant', content: '' };
        updateMessages(conversationId, prev => [...prev, question, reply]);

        requestsRef.current.get(conversationId)?.abort();
        const controller = new AbortController();
        requestsRef.current.set(conversationId, controller);
        setPendingIds(prev => new Set([...prev, conversationId]));

        const appendReply = (text: string) => updateMessages(conversationId, prev => appendToMessage(prev, reply.id, text));
        const stallTimer = startStallTimer(() => {
            appendReply(`\n\n${labels?.aiChatErrorNetwork || labels?.aiChatErrorGeneric || 'The answer stopped arriving.'} ${retryHint(labels)}`);
            controller.abort();
        });

        try {
            // Credentials are resolved (decrypted) at send time, never kept in state.
            const creds = await resolveCredentials();
            if (controller.signal.aborted) return;
            if (!creds) {
                const lockedError = labels?.aiChatError401 || labels?.aiChatErrorGeneric || 'Authentication error';
                appendReply(`${lockedError} ${retryHint(labels)}`);
                onUnauthorized?.();
                return;
            }

            const { providerAndModel, ...credentials } = creds;
            const llmService = getLlmService(providerAndModel, credentials);

            await llmService.streamCompletion({
                messages: buildContextMessages(readableHistory(messages, providerAndModel), systemContext, content, attachments),
                signal: controller.signal,
                onChunk: (text) => {
                    stallTimer.restart();
                    appendReply(text);
                },
            });
        } catch (error: any) {
            if (error?.name !== 'AbortError') {
                appendReply(`\n\n${describeChatError(error, labels)} ${retryHint(labels)}`);
                if (UNAUTHORIZED_STATUSES.has(error?.statusCode)) onUnauthorized?.();
            }
        } finally {
            stallTimer.stop();
            // A cancelled question may end after the next one started, which is not its to close.
            if (requestsRef.current.get(conversationId) === controller) endRequest(conversationId);
        }
    }, [conversationId, messages, updateMessages, systemContext, labels, resolveCredentials, onUnauthorized, endRequest]);

    const cancelMessage = useCallback((id: string = conversationId) => {
        requestsRef.current.get(id)?.abort();
        endRequest(id);
    }, [conversationId, endRequest]);

    const cancelAll = useCallback(() => {
        for (const id of requestsRef.current.keys()) cancelMessage(id);
    }, [cancelMessage]);

    const clearMessages = useCallback(() => {
        cancelMessage();
        updateMessages(conversationId, () => []);
    }, [cancelMessage, conversationId, updateMessages]);

    return {
        isLoading: pendingIds.has(conversationId),
        isAnyLoading: pendingIds.size > 0,
        sendMessage,
        cancelMessage,
        cancelAll,
        clearMessages,
    };
}
