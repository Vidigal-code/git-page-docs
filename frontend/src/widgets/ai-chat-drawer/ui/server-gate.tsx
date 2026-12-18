import React from 'react';
import type { AiChatServer } from '@/entities/docs';
import formStyles from '../../../features/ask-ai/ui/ask-ai-form.module.css';
import styles from './ai-chat.module.css';

/** Whether the server of the site can be asked by this reader. */
export type ServerAccess = 'checking' | 'signedIn' | 'signedOut' | 'expired' | 'unreachable';

export interface ServerGateLabels {
    aiChatServerSignInDesc?: string;
    aiChatServerSignInBtn?: string;
    aiChatServerRetryBtn?: string;
    aiChatServerError401?: string;
    aiChatServerErrorNetwork?: string;
    aiChatServerInvalid?: string;
}

/** Shown when `site.aiChatServer` cannot be used: the owner of the site has to fix the named field. */
function InvalidServerNotice({ field, labels }: Readonly<{ field: string; labels: ServerGateLabels }>) {
    const text = labels.aiChatServerInvalid || 'The assistant is unavailable: {field} is not valid in the configuration of this site.';
    return (
        <div className={styles.formArea}>
            <p className={formStyles.formError} role="alert">{text.replace('{field}', `site.aiChatServer.${field}`)}</p>
        </div>
    );
}

type BlockedAccess = Exclude<ServerAccess, 'signedIn' | 'checking'>;

function resolveMessage(access: BlockedAccess, labels: ServerGateLabels): string {
    const messages: Record<BlockedAccess, string> = {
        signedOut: labels.aiChatServerSignInDesc || 'Sign in to this site to use the assistant.',
        expired: labels.aiChatServerError401 || 'You are not signed in, or your session has expired.',
        unreachable: labels.aiChatServerErrorNetwork || 'The server of this site could not be reached.',
    };
    return messages[access];
}

interface ServerGateProps {
    access: Exclude<ServerAccess, 'signedIn'>;
    loginUrl?: string;
    labels: ServerGateLabels;
    onRetry: () => void;
}

/** Takes the place of the conversation while nobody is signed in to the server of the site. */
function ServerGate({ access, loginUrl, labels, onRetry }: Readonly<ServerGateProps>) {
    if (access === 'checking') return <div className={styles.formArea} aria-busy="true">…</div>;
    return (
        <div className={styles.formArea} data-testid="ai-chat-server-gate">
            <div className={formStyles.formContainer}>
                <output>{resolveMessage(access, labels)}</output>
                {access !== 'unreachable' && loginUrl && (
                    <a className={formStyles.btnPrimary} href={loginUrl} target="_blank" rel="noopener noreferrer" data-testid="ai-chat-sign-in">
                        {labels.aiChatServerSignInBtn || 'Sign in'}
                    </a>
                )}
                <button type="button" className={styles.linkButton} onClick={onRetry} data-testid="ai-chat-server-retry">
                    {labels.aiChatServerRetryBtn || 'Try again'}
                </button>
            </div>
        </div>
    );
}

interface ServerNoticeProps {
    server: AiChatServer;
    access: ServerAccess;
    labels: ServerGateLabels;
    onRetry: () => void;
}

/** Why the server of the site cannot be asked yet, or nothing when it can. */
export function ServerNotice({ server, access, labels, onRetry }: Readonly<ServerNoticeProps>) {
    if (server.kind === 'invalid') return <InvalidServerNotice field={server.field} labels={labels} />;
    if (access === 'signedIn') return null;
    return <ServerGate access={access} loginUrl={server.loginUrl} labels={labels} onRetry={onRetry} />;
}
