import React, { useEffect, useRef } from 'react';
import { FiPlus } from '@react-icons/all-files/fi/FiPlus';
import { FiSettings } from '@react-icons/all-files/fi/FiSettings';
import { FiX } from '@react-icons/all-files/fi/FiX';
import { conversationTitle, type ConversationsState } from '../../../features/ask-ai/model/conversations';
import { resolveConversationCopy, type AiChatConversationLabels } from './ai-chat-conversation-copy';
import styles from './chat-conversations.module.css';

interface ChatTabsProps {
    state: ConversationsState;
    labels: AiChatConversationLabels;
    onOpen: (id: string) => void;
    onClose: (id: string) => void;
    onStart: () => void;
    /** Chooses the AI of a conversation, when the reader brings the key. */
    onConfigure?: (id: string) => void;
}

/** One tab per open conversation; they scroll sideways where they do not fit. */
export function ChatTabs({ state, labels, onOpen, onClose, onStart, onConfigure }: Readonly<ChatTabsProps>) {
    const copy = resolveConversationCopy(labels);
    const startButtonRef = useRef<HTMLButtonElement>(null);
    const activeTabRef = useRef<HTMLLIElement>(null);

    useEffect(() => {
        activeTabRef.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }, [state.activeId]);

    /** The button that had the focus goes away with its tab. */
    const closeTab = (id: string) => {
        onClose(id);
        startButtonRef.current?.focus();
    };

    return (
        <nav className={styles.tabs} aria-label={copy.aiChatTabsLabel} data-testid="ai-chat-tabs">
            <ul className={styles.tabList}>
                {state.conversations.filter(({ isOpen }) => isOpen).map((conversation) => {
                    const title = conversationTitle(conversation) || copy.aiChatUntitledChat;
                    const isActive = conversation.id === state.activeId;
                    const configureLabel = `${copy.aiChatConversationAiBtn}: ${title}`;
                    const closeLabel = `${copy.aiChatCloseChatBtn}: ${title}`;
                    return (
                        <li key={conversation.id} ref={isActive ? activeTabRef : undefined} className={styles.tab} data-active={isActive}>
                            <button
                                type="button"
                                className={styles.tabTitle}
                                aria-current={isActive || undefined}
                                title={title}
                                onClick={() => onOpen(conversation.id)}
                            >
                                {title}
                            </button>
                            {onConfigure && (
                                <button type="button" className={styles.tabAction} aria-label={configureLabel} title={configureLabel} onClick={() => onConfigure(conversation.id)}>
                                    <FiSettings aria-hidden />
                                </button>
                            )}
                            <button type="button" className={styles.tabAction} aria-label={closeLabel} title={closeLabel} onClick={() => closeTab(conversation.id)}>
                                <FiX aria-hidden />
                            </button>
                        </li>
                    );
                })}
            </ul>
            <button ref={startButtonRef} type="button" className={styles.tabAdd} aria-label={copy.aiChatNewChatBtn} title={copy.aiChatNewChatBtn} onClick={onStart}>
                <FiPlus aria-hidden />
            </button>
        </nav>
    );
}
