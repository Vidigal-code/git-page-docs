import React, { useRef, useState } from 'react';
import { FiPlus } from '@react-icons/all-files/fi/FiPlus';
import { FiSettings } from '@react-icons/all-files/fi/FiSettings';
import { FiTrash2 } from '@react-icons/all-files/fi/FiTrash2';
import { conversationTitle, searchConversations, type Conversation } from '../../../features/ask-ai/model/conversations';
import { ActionButton } from '../../../shared/ui/action-bar';
import { createDateFormat, groupByDay } from '../model/group-by-day';
import { paginate } from '../model/paginate';
import { resolveConversationCopy, type AiChatConversationLabels } from './ai-chat-conversation-copy';
import { ChatDialog } from './chat-dialog';
import { HistoryPagination } from './history-pagination';
import styles from './chat-conversations.module.css';

const CONVERSATIONS_PER_PAGE = 6;

interface ChatHistoryDialogProps {
    conversations: readonly Conversation[];
    activeId: string;
    language: string;
    labels: AiChatConversationLabels & { menuCloseLabel?: string };
    /** Name of the AI that answers a conversation, when the reader chooses it. */
    describeModel?: (conversation: Conversation) => string;
    onOpen: (id: string) => void;
    onDelete: (id: string) => void;
    /** Chooses the AI of a conversation, when the reader brings the key. */
    onConfigure?: (id: string) => void;
    onStart: () => void;
    /** Something has to be over it: it leaves the screen and keeps what was typed. */
    isHidden?: boolean;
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
    onConfigure,
    onStart,
    isHidden,
    onClose,
}: Readonly<ChatHistoryDialogProps>) {
    const copy = resolveConversationCopy(labels);
    const searchRef = useRef<HTMLInputElement>(null);
    const [search, setSearch] = useState('');
    const [pageIndex, setPageIndex] = useState(0);
    const page = paginate(searchConversations(conversations, search), pageIndex, CONVERSATIONS_PER_PAGE);
    const days = groupByDay(page.items, {
        now: new Date(),
        language,
        labels: { today: copy.aiChatHistoryToday, yesterday: copy.aiChatHistoryYesterday },
    });
    const time = createDateFormat(language, { timeStyle: 'short' });

    const changeSearch = (text: string) => {
        setSearch(text);
        setPageIndex(0);
    };

    /** The button that had the focus goes away with its entry. */
    const deleteEntry = (id: string) => {
        onDelete(id);
        searchRef.current?.focus();
    };

    return (
        <ChatDialog title={copy.aiChatHistoryTitle} closeLabel={labels.menuCloseLabel} testId="ai-chat-history" isHidden={isHidden} onClose={onClose}>
            <div className={styles.historyTools}>
                <input
                    ref={searchRef}
                    type="search"
                    className={styles.historySearch}
                    value={search}
                    onChange={(event) => changeSearch(event.target.value)}
                    placeholder={copy.aiChatHistorySearch}
                    aria-label={copy.aiChatHistorySearch}
                />
                <button type="button" className={styles.historyStart} onClick={onStart}>
                    <FiPlus aria-hidden />
                    {copy.aiChatNewChatBtn}
                </button>
            </div>
            {/* Another page starts from its first conversation. */}
            <div key={page.index} className={styles.historyList}>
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
                                        {onConfigure && (
                                            <ActionButton label={`${copy.aiChatConversationAiBtn}: ${title}`} onClick={() => onConfigure(conversation.id)}>
                                                <FiSettings aria-hidden />
                                            </ActionButton>
                                        )}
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
            {page.count > 1 && <HistoryPagination page={page} copy={copy} onSelect={setPageIndex} />}
        </ChatDialog>
    );
}
