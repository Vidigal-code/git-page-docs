import { useState, useRef, useCallback } from 'react';
import { startStallTimer } from '@/shared/lib/stall-timer';
import { getLlmService, BaseChatMessage, LlmCredentials, MultimodalAttachment } from '../api/llm-factory';

export interface ChatMessage extends BaseChatMessage {
    id: string;
}

/** Credentials + provider the resolver hands back at send time. Returning
 * null means "locked or no key for this provider" → the chat surfaces the
 * same auth error as a 401 instead of calling the provider. */
export interface ResolvedChatCredentials extends LlmCredentials {
    providerAndModel: string;
}

export type ResolveChatCredentials = () => Promise<ResolvedChatCredentials | null>;

/** Appends `text` to the message with `id`, leaving every other message untouched. */
function appendToMessage(messages: ChatMessage[], id: string, text: string): ChatMessage[] {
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

/** History + (one) system prompt + the new user turn, in provider order. */
function buildContextMessages(
    history: ChatMessage[],
    systemContext: string | undefined,
    content: string,
    attachments?: MultimodalAttachment[],
): BaseChatMessage[] {
    const contextMsg: BaseChatMessage[] = history.map(m => ({ role: m.role, content: m.content, attachments: m.attachments }));

    if (systemContext && !contextMsg.some(m => m.role === 'system')) {
        contextMsg.unshift({ role: 'system', content: systemContext, attachments: undefined });
    }

    contextMsg.push({ role: 'user', content, attachments });
    return contextMsg;
}

export interface UseAiChatOptions {
    /** Decrypts the credentials at send time (the drawer reads them from the vault). */
    resolveCredentials: ResolveChatCredentials;
    systemContext?: string;
    labels?: any;
    /** Nobody is signed in, or the credentials were refused. */
    onUnauthorized?: () => void;
}

const UNAUTHORIZED_STATUSES: ReadonlySet<number> = new Set([401, 403]);

export function useAiChat({ resolveCredentials, systemContext, labels, onUnauthorized }: UseAiChatOptions) {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const abortControllerRef = useRef<AbortController | null>(null);

    const sendMessage = useCallback(async (content: string, attachments?: MultimodalAttachment[]) => {
        if (!content.trim() && (!attachments || attachments.length === 0)) return;

        const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', content, attachments };

        setMessages(prev => [...prev, userMsg]);
        setIsLoading(true);

        const aiMsgId = (Date.now() + 1).toString();
        const aiMsgEmpty: ChatMessage = { id: aiMsgId, role: 'assistant', content: '' };

        setMessages(prev => [...prev, aiMsgEmpty]);

        abortControllerRef.current?.abort();

        const controller = new AbortController();
        abortControllerRef.current = controller;

        const appendReply = (text: string) => setMessages(prev => appendToMessage(prev, aiMsgId, text));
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
                messages: buildContextMessages(messages, systemContext, content, attachments),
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
            if (abortControllerRef.current === controller) {
                setIsLoading(false);
                abortControllerRef.current = null;
            }
        }
    }, [messages, systemContext, labels, resolveCredentials, onUnauthorized]);

    const cancelMessage = useCallback(() => {
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
            abortControllerRef.current = null;
            setIsLoading(false);
        }
    }, []);

    const clearMessages = useCallback(() => {
        setMessages([]);
        cancelMessage();
    }, [cancelMessage]);

    return {
        messages,
        isLoading,
        sendMessage,
        cancelMessage,
        clearMessages
    };
}
