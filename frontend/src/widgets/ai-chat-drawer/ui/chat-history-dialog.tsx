import React, { useId, useRef, useState } from 'react';
import { FiPlus } from '@react-icons/all-files/fi/FiPlus';
import { FiTrash2 } from '@react-icons/all-files/fi/FiTrash2';
import { FiX } from '@react-icons/all-files/fi/FiX';
import { conversationTitle, searchConversations, type Conversation } from '../../../features/ask-ai/model/conversations';
import { useModalDialog } from '../../../shared/lib/use-modal-dialog';
import { ActionButton } from '../../../shared/ui/action-bar';
import { createDateFormat, groupByDay } from '../model/group-by-day';
import { resolveConversationCopy, type AiChatConversationLabels } from './ai-chat-conversation-copy';
import styles from './chat-conversations.module.css';

interface ChatHistoryDialogProps {
    conversations: readonly Conversation[];
    activeId: string;
    language: string;
    labels: AiChatConversationLabels & { menuCloseLabel?: string };
    /** Name of the AI that answers a conversation, when the reader chooses it. */
    describeModel?: (conversation: Conversation) => string;
    onOpen: (id: string) => void;
    onDelete: (id: string) => void;
    onStart: () => void;
    /** Kept between renders by the owner: the dialog listens with it while it is open. */
    onClose: () => void;
}

/** Every conversation of the session by day, like the history of a browser, in the middle of the window. */
export function ChatHistoryDialog({
    conversations,
    activeId,
    language,
    labels,
    describeModel,
    onOpen,
    onDelete,
    onStart,
    onClose,
}: Readonly<ChatHistoryDialogProps>) {
    const copy = resolveConversationCopy(labels);
    const { dialogRef, closeOnCancel } = useModalDialog(onClose);
    const titleId = useId();
    const searchRef = useRef<HTMLInputElement>(null);
    const [search, setSearch] = useState('');
    const days = groupByDay(searchConversations(conversations, search), {
        now: new Date(),
        language,
        labels: { today: copy.aiChatHistoryToday, yesterday: copy.aiChatHistoryYesterday },
    });
    const time = createDateFormat(language, { timeStyle: 'short' });

    /** The button that had the focus goes away with its entry. */
    const deleteEntry = (id: string) => {
        onDelete(id);
        searchRef.current?.focus();
    };

    return (
        <dialog ref={dialogRef} className={styles.history} aria-labelledby={titleId} onCancel={closeOnCancel} data-testid="ai-chat-history">
            <div className={styles.historySurface}>
                <header className={styles.historyHeader}>
                    <h2 id={titleId} className={styles.historyTitle}>{copy.aiChatHistoryTitle}</h2>
                    <ActionButton label={labels.menuCloseLabel || 'Close'} onClick={onClose}>
                        <FiX aria-hidden />
                    </ActionButton>
                </header>
                <div className={styles.historyTools}>
                    <input
                        ref={searchRef}
                        type="search"
                        className={styles.historySearch}
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder={copy.aiChatHistorySearch}
                        aria-label={copy.aiChatHistorySearch}
                    />
                    <button type="button" className={styles.historyStart} onClick={onStart}>
                        <FiPlus aria-hidden />
                        {copy.aiChatNewChatBtn}
                    </button>
                </div>
                <div className={styles.historyList}>
                    {days.length === 0 && <p className={styles.historyEmpty}>{copy.aiChatHistoryEmpty}</p>}
                    {days.map((day) => (
                        <section key={day.label}>
                            <h3 className={styles.historyDay}>{day.label}</h3>
                            <ul className={styles.historyEntries}>
                                {day.conversations.map((conversation) => {
                                    const title = conversationTitle(conversation) || copy.aiChatUntitledChat;
                                    const details = [time.format(conversation.updatedAt), describeModel?.(conversation)].filter(Boolean);
                                    return (
                                        <li key={conversation.id} className={styles.historyEntry} data-testid="ai-chat-history-entry">
                                            <button
                                                type="button"
                                                className={styles.historyOpen}
                                                aria-current={conversation.id === activeId || undefined}
                                                onClick={() => onOpen(conversation.id)}
                                            >
                                                <span className={styles.historyEntryTitle}>{title}</span>
                                                <span className={styles.historyEntryDetails}>{details.join(' · ')}</span>
                                            </button>
                                            <ActionButton label={`${copy.aiChatHistoryDeleteBtn}: ${title}`} onClick={() => deleteEntry(conversation.id)}>
                                                <FiTrash2 aria-hidden />
                                            </ActionButton>
                                        </li>
                                    );
                                })}
                            </ul>
                        </section>
                    ))}
                </div>
            </div>
        </dialog>
    );
}
