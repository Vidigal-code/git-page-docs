import type { Conversation } from '../../../features/ask-ai/model/conversations';

export interface DayLabels {
    readonly today: string;
    readonly yesterday: string;
}

export interface ConversationDay {
    readonly label: string;
    readonly conversations: Conversation[];
}

interface DayFormat {
    readonly now: Date;
    readonly language: string;
    readonly labels: DayLabels;
}

/** Dates in the language of the page; English when the browser does not know its code. */
export function createDateFormat(language: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
    try {
        return new Intl.DateTimeFormat(language, options);
    } catch (error) {
        if (!(error instanceof RangeError)) throw error;
        return new Intl.DateTimeFormat('en', options);
    }
}

function dayLabel(day: Date, { now, language, labels }: DayFormat): string {
    const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
    if (day.toDateString() === now.toDateString()) return labels.today;
    if (day.toDateString() === yesterday.toDateString()) return labels.yesterday;
    return createDateFormat(language, { dateStyle: 'full' }).format(day);
}

/** Splits the conversations, already in order, by the day of their last message. */
export function groupByDay(conversations: readonly Conversation[], format: DayFormat): ConversationDay[] {
    const days: ConversationDay[] = [];
    for (const conversation of conversations) {
        const label = dayLabel(new Date(conversation.updatedAt), format);
        const current = days.at(-1);
        if (current?.label === label) current.conversations.push(conversation);
        else days.push({ label, conversations: [conversation] });
    }
    return days;
}
