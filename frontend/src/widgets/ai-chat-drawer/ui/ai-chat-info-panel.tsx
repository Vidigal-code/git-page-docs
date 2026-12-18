/**
 * @file ai-chat-info-panel.tsx
 * @description "How it works" tab of the AI chat drawer: how the assistant
 * protects the API key, how to use it, every event of the flow the user may
 * run into, the risks that remain and, for a reader who types a key, how the
 * site can answer without one in the browser. All copy comes from the langmenu
 * (`aiChatInfo*` keys, one list item per line) with English fallbacks.
 */
import React from 'react';
import { FiAlertCircle } from '@/shared/ui/fallback-icons';
import type { AiChatSettings } from '@/entities/docs';
import formStyles from '../../../features/ask-ai/ui/ask-ai-form.module.css';
import styles from './ai-chat.module.css';
import { AI_CHAT_INFO_FALLBACK as FALLBACK, type AiChatInfoLabels } from './ai-chat-info-copy';

export type { AiChatInfoLabels } from './ai-chat-info-copy';

type LabelKey = keyof AiChatInfoLabels;
type InfoListStyle = 'bulleted' | 'numbered';
type InfoTone = 'neutral' | 'warning';

interface InfoSectionSpec {
    readonly testId: string;
    readonly titleKey: LabelKey;
    readonly itemKeys: readonly LabelKey[];
    readonly listStyle: InfoListStyle;
    readonly tone: InfoTone;
}

type ItemKeys = Readonly<Record<'works' | 'how' | 'flow' | 'risks', readonly LabelKey[]>>;

/** What the guide tells depends on who holds the provider key: the reader or the server of the site. */
function resolveItemKeys({ server, eraseOnLock }: AiChatSettings): ItemKeys {
    if (server) {
        return {
            works: eraseOnLock ? ['aiChatInfoServerWorksItems', 'aiChatInfoServerEraseItems'] : ['aiChatInfoServerWorksItems'],
            how: ['aiChatInfoServerHowItems'],
            flow: ['aiChatInfoServerFlowItems'],
            risks: ['aiChatInfoServerRisksItems'],
        };
    }
    return {
        works: ['aiChatInfoWorksItems', eraseOnLock ? 'aiChatInfoEraseItems' : 'aiChatInfoLockItems'],
        how: ['aiChatInfoHowItems'],
        flow: ['aiChatInfoFlowItems'],
        risks: ['aiChatInfoRisksItems'],
    };
}

/** Closes the guide of a reader who types a key: how the site can answer without one in the browser. */
const KEYLESS_SECTION: InfoSectionSpec = {
    testId: 'ai-chat-info-keyless',
    titleKey: 'aiChatInfoKeylessTitle',
    itemKeys: ['aiChatInfoKeylessItems'],
    listStyle: 'bulleted',
    tone: 'neutral',
};

/** The guide's sections, in reading order; each list is one or more langmenu values, one item per line. */
function resolveSections(settings: AiChatSettings): readonly InfoSectionSpec[] {
    const items = resolveItemKeys(settings);
    const ownSections: readonly InfoSectionSpec[] = [
        { testId: 'ai-chat-info-works', titleKey: 'aiChatInfoWorksTitle', itemKeys: items.works, listStyle: 'bulleted', tone: 'neutral' },
        { testId: 'ai-chat-info-how', titleKey: 'aiChatInfoHowTitle', itemKeys: items.how, listStyle: 'numbered', tone: 'neutral' },
        { testId: 'ai-chat-info-flow', titleKey: 'aiChatInfoFlowTitle', itemKeys: items.flow, listStyle: 'bulleted', tone: 'neutral' },
        { testId: 'ai-chat-info-risks', titleKey: 'aiChatInfoRisksTitle', itemKeys: items.risks, listStyle: 'bulleted', tone: 'warning' },
    ];
    return settings.server ? ownSections : [...ownSections, KEYLESS_SECTION];
}

/** Placeholder in the copy replaced by the configured auto-lock time. */
const SECONDS_PLACEHOLDER = '{seconds}';

function pick(labels: AiChatInfoLabels, key: LabelKey): string {
    return labels[key] || FALLBACK[key];
}

/** One item per line; with the timer off, what happens after the idle time is left out. */
function toItems(text: string, seconds: number): string[] {
    return text
        .split('\n')
        .filter((line) => seconds > 0 || !line.includes(SECONDS_PLACEHOLDER))
        .map((line) => line.trim().replace(SECONDS_PLACEHOLDER, String(seconds)))
        .filter(Boolean);
}

interface InfoSectionProps {
    readonly spec: InfoSectionSpec;
    readonly title: string;
    readonly items: readonly string[];
}

function InfoSection({ spec, title, items }: Readonly<InfoSectionProps>) {
    const List = spec.listStyle === 'numbered' ? 'ol' : 'ul';
    const toneClass = spec.tone === 'warning' ? styles.infoSectionWarning : '';
    return (
        <section className={`${styles.infoSection} ${toneClass}`} data-testid={spec.testId}>
            <h4 className={styles.infoSectionTitle}>{title}</h4>
            <List className={styles.infoList}>
                {items.map((item) => (
                    <li key={item}>{item}</li>
                ))}
            </List>
        </section>
    );
}

interface AiChatInfoPanelProps {
    labels: AiChatInfoLabels;
    settings: AiChatSettings;
    onClose: () => void;
}

export function AiChatInfoPanel({ labels, settings, onClose }: Readonly<AiChatInfoPanelProps>) {
    const titleId = React.useId();

    return (
        <div className={styles.infoArea} data-testid="ai-chat-info-panel">
            <article className={styles.infoContainer} aria-labelledby={titleId}>
                <header className={styles.infoHeader}>
                    <span className={styles.infoIcon} aria-hidden>
                        <FiAlertCircle />
                    </span>
                    <h3 id={titleId}>{pick(labels, 'aiChatInfoTitle')}</h3>
                </header>
                <p className={styles.infoIntro}>{pick(labels, settings.server ? 'aiChatInfoServerIntro' : 'aiChatInfoIntro')}</p>
                {resolveSections(settings).map((spec) => (
                    <InfoSection
                        key={spec.testId}
                        spec={spec}
                        title={pick(labels, spec.titleKey)}
                        items={spec.itemKeys.flatMap((key) => toItems(pick(labels, key), settings.autoLockSeconds))}
                    />
                ))}
                <button type="button" className={formStyles.btnPrimary} onClick={onClose}>
                    {pick(labels, 'aiChatInfoBackBtn')}
                </button>
            </article>
        </div>
    );
}
