import React from 'react';
import { FiChevronLeft } from '@react-icons/all-files/fi/FiChevronLeft';
import { FiChevronRight } from '@react-icons/all-files/fi/FiChevronRight';
import { ActionButton } from '../../../shared/ui/action-bar';
import type { Page } from '../model/paginate';
import styles from './chat-conversations.module.css';

interface HistoryPaginationProps {
    page: Pick<Page<unknown>, 'index' | 'count'>;
    copy: { paginationPages: string; paginationPrevious: string; paginationNext: string };
    onSelect: (index: number) => void;
}

/** Goes through the pages of the history; it is always under the list, which is what scrolls. */
export function HistoryPagination({ page: { index, count }, copy, onSelect }: Readonly<HistoryPaginationProps>) {
    const isFirst = index === 0;
    const isLast = index === count - 1;
    /** A disabled button would lose the focus of the keyboard when it reaches the end. */
    const go = (next: number) => {
        if (next >= 0 && next < count) onSelect(next);
    };
    return (
        <nav className={styles.historyPages} aria-label={copy.paginationPages}>
            <ActionButton label={copy.paginationPrevious} aria-disabled={isFirst} onClick={() => go(index - 1)}>
                <FiChevronLeft aria-hidden />
            </ActionButton>
            <output className={styles.historyPage}>{`${copy.paginationPages} ${index + 1} / ${count}`}</output>
            <ActionButton label={copy.paginationNext} aria-disabled={isLast} onClick={() => go(index + 1)}>
                <FiChevronRight aria-hidden />
            </ActionButton>
        </nav>
    );
}
