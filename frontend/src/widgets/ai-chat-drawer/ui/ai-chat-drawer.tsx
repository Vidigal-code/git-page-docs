/**
 * @file ai-chat-drawer.tsx
 * @description The floating/drawer chat interface widget supporting multimedia.
 */
import React, { useState, useEffect, useMemo, useRef, useCallback, useId } from 'react';
import Image from 'next/image';
import { FiClock } from '@react-icons/all-files/fi/FiClock';
import { FiMessageCircle } from '@react-icons/all-files/fi/FiMessageCircle';
import { BsRobot, FiAlertCircle } from '@/shared/ui/fallback-icons';
import { IconSlot } from "@/shared/ui/icon-slot";
import { ReactIconByTag } from "@/shared/ui/react-icon-by-tag";
import { ApiKeyForm, type AiChoice } from '../../../features/ask-ai/ui/api-key-form';
import { aiStorage } from '../../../shared/lib/ai-storage';
import { renderChatMarkdown } from '../../../shared/lib/render-chat-markdown';
import { acceptsAudio, describeProviderAndModel, OLLAMA_DEFAULT_BASE_URL } from '../../../shared/config/ai-config';
import type { AiChatSettings } from '@/entities/docs';
import { hasDraft, type ChatMessage, type Conversation } from '../../../features/ask-ai/model/conversations';
import { readAttachment } from '../../../features/ask-ai/model/read-attachment';
import { useAiChat } from '../../../features/ask-ai/model/use-ai-chat';
import { useConversations } from '../../../features/ask-ai/model/use-conversations';
import type { MultimodalAttachment } from '../../../features/ask-ai/api/providers/llm-types';
import { ConfirmPopup } from '../../../shared/ui/confirm-popup/confirm-popup';
import { DrawerFrame } from './drawer-frame';
import { InactivityLockDialog } from './inactivity-lock-dialog';
import { AiChatInfoPanel } from './ai-chat-info-panel';
import { useChatVault, type VaultState } from '../model/use-chat-vault';
import { useDrawerWidth } from '../model/use-drawer-width';
import { useIdleProtection } from '../model/use-idle-protection';
import { resolveConversationCopy } from './ai-chat-conversation-copy';
import { ConversationAiDialog } from './conversation-ai-dialog';
import { ChatHistoryDialog } from './chat-history-dialog';
import { ChatTabs } from './chat-tabs';
import { ServerNotice, type ServerAccess } from './server-gate';
import { useServerAccess } from './use-server-access';
import formStyles from '../../../features/ask-ai/ui/ask-ai-form.module.css';
import styles from './ai-chat.module.css';

const DEFAULT_PROVIDER_AND_MODEL = 'openai:gpt-4o-mini';
/** Runs on the computer of the reader: what is saved for it is an address, and only when it is not the usual one. */
const KEYLESS_PROVIDER = 'ollama';

/** "openai:gpt-4o" -> "openai" */
function providerOf(providerAndModel: string): string {
    return providerAndModel.split(':')[0];
}


/** How long the conversations stay still before they are written to the encrypted vault of the tab. */
const SAVE_DELAY_MS = 800;

interface AiChatDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    icons: any;
    labels: any;
    /** Language of the dates in the history. */
    language: string;
    systemContext?: string;
    settings: AiChatSettings;
}

function renderIcon(config: any, defaultTag: string) {
    if (!config) return null;
    if (config.useReactIcon) {
        return (
            <IconSlot style={config.reactIconStyle}>
                <ReactIconByTag tag={config.reactIconTag || defaultTag} fallback={<BsRobot />} />
            </IconSlot>
        );
    }
    return (
        <Image
            src={config.iconImage}
            alt="Icon"
            width={config.iconImgWidth}
            height={config.iconImgHeight}
            style={{ objectFit: 'contain' }}
        />
    );
}

function eraseDialogLabels(labels: any) {
    return {
        title: labels.aiChatAutoEraseTitle || 'Are you still there?',
        description: labels.aiChatAutoEraseDesc || 'The conversation and everything the chat keeps on this page will be erased in {seconds}s.',
        confirm: labels.aiChatAutoEraseConfirmBtn || 'Erase now',
        cancel: labels.aiChatAutoEraseCancelBtn || 'Keep using',
    };
}

function lockDialogLabels(labels: any) {
    return {
        title: labels.aiChatAutoLockTitle || 'Inactivity lock',
        description: labels.aiChatAutoLockDesc || 'You have not used the AI for a while. The chat locks and your keys stay encrypted in {seconds}s.',
        confirm: labels.aiChatAutoLockConfirmBtn || 'OK',
        cancel: labels.aiChatAutoLockCancelBtn || 'Cancel',
    };
}

/** The server answers for a login, so its errors must not talk about API keys. */
function resolveServerErrorLabels(labels: any) {
    return {
        ...labels,
        aiChatError401: labels.aiChatServerError401 || 'You are not signed in, or your session has expired.',
        aiChatErrorNetwork: labels.aiChatServerErrorNetwork || 'The server of this site could not be reached.',
    };
}

function resolveResetPopupLabels(labels: any) {
    return {
        title: labels.aiChatResetPopupTitle || 'Reset password?',
        description: labels.aiChatResetPopupDesc || 'This erases the saved API keys, every conversation and the local password. You will then create a new password. This cannot be undone.',
        confirmText: labels.aiChatResetConfirmBtn || 'Reset and erase',
        cancelText: labels.aiChatResetCancelBtn || 'Cancel',
    };
}

interface VaultGateProps {
    vaultState: Exclude<VaultState, 'unlocked'>;
    labels: any;
    passwordInput: string;
    gateError: string;
    isUnlocking: boolean;
    onPasswordChange: (value: string) => void;
    onUnlock: () => void;
    onRequestReset: () => void;
}

/** Password form of the vault gate: create on first run, unlock afterwards. */
function VaultGateForm({
    vaultState,
    labels,
    passwordInput,
    gateError,
    isUnlocking,
    onPasswordChange,
    onUnlock,
    onRequestReset,
}: Readonly<Omit<VaultGateProps, 'vaultState'> & { vaultState: 'create' | 'locked' }>) {
    const isCreate = vaultState === 'create';
    const description = isCreate
        ? (labels.aiChatPasswordCreateDesc || 'Create a local password to encrypt your API keys.')
        : (labels.aiChatPasswordUnlockDesc || 'Enter your local password to unlock.');
    const unlockLabel = isCreate
        ? (labels.aiChatCreatePasswordBtn || 'Create password')
        : (labels.aiChatUnlockBtn || 'Unlock');
    return (
        <form
            className={formStyles.formContainer}
            onSubmit={e => { e.preventDefault(); onUnlock(); }}
        >
            <div className={formStyles.formHeader}>
                <p>{description}</p>
            </div>
            <label className={formStyles.formGroup}>
                {labels.aiChatPasswordPlaceholder || 'Local password'}
                <input
                    data-testid="drawer-password-input"
                    type="password"
                    value={passwordInput}
                    onChange={e => onPasswordChange(e.target.value)}
                    placeholder={labels.aiChatPasswordPlaceholder || 'Local password'}
                    className={formStyles.formInput}
                    autoComplete={isCreate ? 'new-password' : 'current-password'}
                />
            </label>
            {gateError && <p data-testid="drawer-gate-error" className={formStyles.formError} role="alert">{gateError}</p>}
            <div className={formStyles.formActions}>
                <button
                    type="submit"
                    data-testid="drawer-unlock-button"
                    aria-busy={isUnlocking}
                    className={formStyles.btnPrimary}
                >
                    {unlockLabel}
                </button>
                <button
                    type="button"
                    data-testid="drawer-reset-password"
                    onClick={onRequestReset}
                    className={formStyles.btnSecondary}
                >
                    {labels.aiChatResetBtn || 'Reset password'}
                </button>
            </div>
        </form>
    );
}

/** Encrypted-vault gate shown until the session password is known. */
function VaultGate({ vaultState, ...formProps }: Readonly<VaultGateProps>) {
    return (
        <div data-testid="ai-chat-gate" className={styles.formArea}>
            {vaultState === 'loading' ? (
                <p style={{ color: 'var(--text-secondary)' }}>…</p>
            ) : (
                <VaultGateForm vaultState={vaultState} {...formProps} />
            )}
        </div>
    );
}

/** The text of one message; parsed again only when it changes, as every piece of a reply renders the whole list. */
function MessageContent({ content }: Readonly<{ content: string }>) {
    const html = useMemo(() => renderChatMarkdown(content), [content]);
    return <div className={styles.markdownContent} dangerouslySetInnerHTML={{ __html: html }} />;
}

interface ChatMessagesProps {
    messages: readonly ChatMessage[];
    isLoading: boolean;
    labels: any;
    icons: any;
    endRef: React.RefObject<HTMLDivElement | null>;
}

/** Conversation transcript: greeting, messages, and the typing indicator while a reply is pending. */
function ChatMessages({ messages, isLoading, labels, icons, endRef }: Readonly<ChatMessagesProps>) {
    const awaitingReply = isLoading && messages.at(-1)?.role === 'user';
    return (
        <div className={styles.transcript} data-testid="ai-chat-messages">
            {messages.length === 0 && (
                <div className={styles.messageRow}>
                    <div className={styles.avatarAi}>
                        {renderIcon(icons.open, "BsRobot")}
                    </div>
                    <div className={styles.bubbleAi}>
                        <p>
                            {labels.aiChatEmptyStateGreeting}
                        </p>
                    </div>
                </div>
            )}

            {messages.map((msg, index) => {
                if (msg.role === 'system') return null;

                const isUser = msg.role === 'user';

                return (
                    <div key={msg.id || index.toString()} className={isUser ? styles.messageRowUser : styles.messageRow}>
                        <div className={isUser ? styles.avatarUser : styles.avatarAi}>
                            {isUser ? (labels.aiChatUserLabel || 'You') : renderIcon(icons.open, "BsRobot")}
                        </div>
                        <div className={isUser ? styles.bubbleUser : styles.bubbleAi}>
                            <MessageContent content={msg.content} />
                        </div>
                    </div>
                );
            })}

            {awaitingReply && (
                <div className={styles.messageRow}>
                    <div className={styles.avatarAi}>
                        {renderIcon(icons.open, "BsRobot")}
                    </div>
                    <div className={styles.bubbleAi} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div className={styles.typingIndicator}>
                            <div className={styles.dot} />
                            <div className={styles.dot} />
                            <div className={styles.dot} />
                        </div>
                    </div>
                </div>
            )}
            <div ref={endRef} />
        </div>
    );
}

interface ChatComposerProps {
    inputValue: string;
    onInputChange: (value: string) => void;
    onKeyDown: (e: React.KeyboardEvent) => void;
    onSend: () => void;
    isLoading: boolean;
    labels: any;
    icons: any;
    providerName: string;
    /** Name of the AI that answers, when the reader chooses it. */
    modelName?: string;
    pendingAttachments: readonly MultimodalAttachment[];
    onClearAttachments: () => void;
    onFileAttachment: (e: React.ChangeEvent<HTMLInputElement>) => void;
    fileInputRef: React.RefObject<HTMLInputElement | null>;
}

/** Input area: pending attachments, the textarea, attach and send/cancel actions. */
function ChatComposer({
    inputValue,
    onInputChange,
    onKeyDown,
    onSend,
    isLoading,
    labels,
    icons,
    providerName,
    modelName,
    pendingAttachments,
    onClearAttachments,
    onFileAttachment,
    fileInputRef,
}: Readonly<ChatComposerProps>) {
    const hasInput = inputValue.trim().length > 0;
    return (
        <div className={styles.inputArea}>
            {pendingAttachments.length > 0 && (
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', padding: '0 0 8px 8px', display: 'flex', alignItems: 'center' }}>
                    {pendingAttachments.length} {labels.aiChatAttachedFilesLabel}
                    <button onClick={onClearAttachments} style={{ marginLeft: 8, background: 'transparent', border: 'none', color: 'var(--danger, #f87171)', cursor: 'pointer' }}>{labels.aiChatRemoveAttachmentBtn}</button>
                </div>
            )}
            <div className={styles.inputContainer}>
                <textarea
                    value={inputValue}
                    onChange={e => onInputChange(e.target.value)}
                    onKeyDown={onKeyDown}
                    placeholder={labels.aiChatPlaceholder}
                    className={styles.textArea}
                    rows={1}
                />

                <div className={styles.inputActions}>
                    <div className={styles.actionButtons}>
                        <button className={styles.actionButton} title={labels.aiChatAttachAriaLabel} onClick={() => fileInputRef.current?.click()}>
                            <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                        </button>
                        <input
                            type="file"
                            ref={fileInputRef}
                            style={{ display: 'none' }}
                            accept={acceptsAudio(providerName) ? 'image/*, audio/*' : 'image/*'}
                            onChange={onFileAttachment}
                        />
                        {modelName && <span className={styles.modelName} title={modelName}>{modelName}</span>}
                    </div>

                    <button
                        onClick={onSend}
                        className={styles.sendButton}
                        data-active={hasInput || isLoading}
                        disabled={!hasInput && !isLoading}
                        title={isLoading ? labels.aiChatCancelResponseLabel : labels.aiChatSendBtn}
                    >
                        {isLoading ? renderIcon(icons.cancel, "FiXCircle") : renderIcon(icons.send, "FiSend")}
                    </button>
                </div>
            </div>
            <div className={styles.disclaimer}>
                {labels.aiChatDisclaimer}
            </div>
        </div>
    );
}

interface HeaderActionsProps {
    labels: any;
    icons: any;
    /** The reader brings the key, so there is one to change, erase or lock. */
    usesOwnKey: boolean;
    canLock: boolean;
    /** The conversations are there to be read: nobody has to unlock them or sign in first. */
    canReadConversations: boolean;
    isChatVisible: boolean;
    isInfoOpen: boolean;
    isExpanded: boolean;
    onShowChat: () => void;
    onShowHistory: () => void;
    onToggleInfo: () => void;
    onClearChat: () => void;
    onClearData: () => void;
    onToggleSettings: () => void;
    onLock: () => void;
    onToggleExpanded: () => void;
    onClose: () => void;
}

function HeaderActions({
    labels,
    icons,
    usesOwnKey,
    canLock,
    canReadConversations,
    isChatVisible,
    isInfoOpen,
    isExpanded,
    onShowChat,
    onShowHistory,
    onToggleInfo,
    onClearChat,
    onClearData,
    onToggleSettings,
    onLock,
    onToggleExpanded,
    onClose,
}: Readonly<HeaderActionsProps>) {
    const backLabel = labels.aiChatInfoBackBtn || 'Back to chat';
    const historyLabel = resolveConversationCopy(labels).aiChatHistoryTitle;
    const iconStyle = icons.settings?.useReactIcon ? icons.settings.reactIconStyle : undefined;
    return (
        <div className={styles.headerActions}>
            <button
                type="button"
                data-testid="ai-chat-back"
                onClick={onShowChat}
                aria-label={backLabel}
                aria-pressed={isChatVisible}
                title={backLabel}
                className={styles.closeButton}
            >
                <IconSlot style={iconStyle}>
                    <FiMessageCircle aria-hidden />
                </IconSlot>
            </button>
            {canReadConversations && (
                <button
                    type="button"
                    data-testid="ai-chat-history-button"
                    onClick={onShowHistory}
                    aria-label={historyLabel}
                    title={historyLabel}
                    className={styles.closeButton}
                >
                    <IconSlot style={iconStyle}>
                        <FiClock aria-hidden />
                    </IconSlot>
                </button>
            )}
            <button
                type="button"
                data-testid="ai-chat-info"
                onClick={onToggleInfo}
                aria-label={labels.aiChatInfoBtn || 'How to use and risks'}
                aria-pressed={isInfoOpen}
                title={labels.aiChatInfoBtn || 'How to use and risks'}
                className={styles.closeButton}
            >
                <IconSlot style={iconStyle}>
                    <ReactIconByTag tag="FiAlertCircle" fallback={<FiAlertCircle />} />
                </IconSlot>
            </button>
            {canReadConversations && (
                <button
                    onClick={onClearChat}
                    aria-label={"Clear Chat"}
                    title={labels.aiChatClearChatPopupTitle}
                    className={styles.closeButton}
                >
                    {renderIcon(icons.clearChat, "FiMessageSquare")}
                </button>
            )}
            {usesOwnKey && (
                <>
                    <button
                        onClick={onClearData}
                        aria-label={"Clear Data"}
                        title={labels.aiChatClearDataPopupTitle}
                        className={styles.closeButton}
                    >
                        {renderIcon(icons.clearData, "FiDatabase")}
                    </button>
                    <button
                        onClick={onToggleSettings}
                        aria-label={labels.aiChatConfigTitle}
                        title={labels.aiChatConfigTitle}
                        className={styles.closeButton}
                    >
                        {renderIcon(icons.settings, "FiSettings")}
                    </button>
                </>
            )}
            {canLock && (
                <button
                    onClick={onLock}
                    aria-label={labels.aiChatLockBtn}
                    title={labels.aiChatLockBtn}
                    className={styles.closeButton}
                >
                    {renderIcon(icons.lock, "FiLock")}
                </button>
            )}
            <button
                onClick={onToggleExpanded}
                aria-label={"Expand or Collapse"}
                title={"Expand or Collapse"}
                className={styles.closeButton}
            >
                {isExpanded ? renderIcon(icons.collapse, "FiMinimize2") : renderIcon(icons.expand, "FiMaximize2")}
            </button>
            <button
                onClick={onClose}
                aria-label={labels.aiChatCloseBtnAriaLabel}
                title={labels.aiChatCloseBtnAriaLabel}
                className={styles.closeButton}
            >
                {renderIcon(icons.close, "IoMdClose")}
            </button>
        </div>
    );
}

type DrawerView = 'info' | 'server' | 'password' | 'key' | 'chat';

interface DrawerState {
    server: AiChatSettings['server'];
    access: ServerAccess;
    vaultState: VaultState;
    hasKey: boolean;
    isSettingsOpen: boolean;
    isInfoOpen: boolean;
}

/** The guide is readable before a password exists, so it wins over every gate. */
function resolveDrawerView({ server, access, vaultState, hasKey, isSettingsOpen, isInfoOpen }: DrawerState): DrawerView {
    if (isInfoOpen) return 'info';
    if (server) return access === 'signedIn' ? 'chat' : 'server';
    if (vaultState !== 'unlocked') return 'password';
    return hasKey && !isSettingsOpen ? 'chat' : 'key';
}

interface ConversationAiControls {
    describeModel: (conversation: Conversation) => string;
    configureConversation: (id: string) => void;
}

/** With a server of the site there is no AI to choose, so nothing names or changes the one of a conversation. */
function conversationAiControls(hasServer: boolean, controls: ConversationAiControls): Partial<ConversationAiControls> {
    return hasServer ? {} : controls;
}

export const AiChatDrawer: React.FC<AiChatDrawerProps> = ({ isOpen, onClose, icons, labels, language, systemContext, settings }) => {
    const { eraseOnLock, server } = settings;
    const { vaultState, savedProviders, unlock, save, lock, erase, saveKey, readKey } = useChatVault({ eraseOnLock, isOpen });
    const { access, checkAgain, expireAccess, resolveServerCredentials } = useServerAccess(server, isOpen);
    const chats = useConversations();
    const { active, state: chatsState } = chats;
    const [wasErased, setWasErased] = useState(false);
    /** A key was typed, even if it was not saved: from then on there is something to erase. */
    const [hasTypedKey, setHasTypedKey] = useState(false);
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [isInfoOpen, setIsInfoOpen] = useState(false);
    const [isHistoryOpen, setIsHistoryOpen] = useState(false);
    /** The conversation whose AI is being chosen. */
    const [configuredId, setConfiguredId] = useState<string>();
    const [isClearChatPopupOpen, setIsClearChatPopupOpen] = useState(false);
    const [isClearDataPopupOpen, setIsClearDataPopupOpen] = useState(false);
    const [isResetPopupOpen, setIsResetPopupOpen] = useState(false);
    const [isExpanded, setIsExpanded] = useState(false);
    const size = useDrawerWidth();
    const [passwordInput, setPasswordInput] = useState('');
    const [gateError, setGateError] = useState('');
    /** The password is being checked, which takes a moment on purpose. */
    const [isUnlocking, setIsUnlocking] = useState(false);
    /** The AI of every conversation that did not choose one of its own. */
    const [sharedModel, setSharedModel] = useState(() => aiStorage.getProvider() || DEFAULT_PROVIDER_AND_MODEL);
    const providerAndModel = active.providerAndModel ?? sharedModel;
    const provider = providerOf(providerAndModel);
    const hasKey = provider === KEYLESS_PROVIDER || savedProviders.includes(provider);

    const resolveVaultCredentials = useCallback(async () => {
        const saved = await readKey(provider);
        if (provider === KEYLESS_PROVIDER) return { providerAndModel, baseUrl: saved };
        return saved ? { providerAndModel, apiKey: saved } : null;
    }, [provider, providerAndModel, readKey]);

    const chatLabels = useMemo(() => (server ? resolveServerErrorLabels(labels) : labels), [server, labels]);
    const { isLoading, isAnyLoading, sendMessage, cancelMessage, cancelAll, clearMessages } = useAiChat({
        conversation: active,
        updateMessages: chats.updateMessages,
        resolveCredentials: server ? resolveServerCredentials : resolveVaultCredentials,
        systemContext,
        labels: chatLabels,
        onUnauthorized: server ? expireAccess : undefined,
    });

    /** Takes the conversations off the page, whatever happens to them next. */
    const leaveSession = () => {
        cancelAll();
        chats.eraseAll();
        setHasTypedKey(false);
        setPasswordInput('');
        setGateError('');
        setIsSettingsOpen(false);
        setIsHistoryOpen(false);
        setConfiguredId(undefined);
    };

    const eraseEverything = () => {
        leaveSession();
        erase();
        aiStorage.clearProvider();
        setSharedModel(DEFAULT_PROVIDER_AND_MODEL);
        setWasErased(true);
    };

    /** The password brings the keys and the conversations back, encrypted until then. */
    const lockSession = () => {
        leaveSession();
        setIsInfoOpen(false);
        lock(chatsState);
    };

    const isUnlocked = !server && vaultState === 'unlocked';
    const autoLock = useIdleProtection({
        isOpen,
        isUnlocked,
        isAnswering: isAnyLoading,
        hasConversation: chatsState.conversations.some((item) => item.messages.length > 0 || hasDraft(item)),
        hasKey: savedProviders.length > 0 || hasTypedKey,
        settings,
        onErase: eraseEverything,
        onLock: lockSession,
    });

    // A vault in memory has nothing to gain from it: there the conversations are encrypted when the chat locks.
    const isSavedAsItChanges = isUnlocked && !eraseOnLock;
    useEffect(() => {
        if (!isSavedAsItChanges) return undefined;
        const timer = setTimeout(() => void save(chatsState), SAVE_DELAY_MS);
        return () => clearTimeout(timer);
    }, [isSavedAsItChanges, chatsState, save]);

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const drawerContentRef = useRef<HTMLDivElement>(null);
    const titleId = useId();

    // Any interaction inside the drawer counts as activity for the auto-lock.
    // Native listeners (not JSX handlers) keep the wrapper a plain container.
    const { registerActivity } = autoLock;
    useEffect(() => {
        if (!isOpen) return undefined;
        // A list of options is a dialog at the end of the page, outside of the drawer.
        const register = ({ target }: Event) => {
            if (target instanceof Element && (drawerContentRef.current?.contains(target) || target.closest('dialog'))) registerActivity();
        };
        const events = ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart'] as const;
        events.forEach((name) => document.addEventListener(name, register, { passive: true }));
        return () => events.forEach((name) => document.removeEventListener(name, register));
    }, [isOpen, registerActivity]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [active.messages, isLoading]);

    const closeHistory = useCallback(() => setIsHistoryOpen(false), []);
    const closeConversationAi = useCallback(() => setConfiguredId(undefined), []);

    if (!isOpen) return null;

    const handleUnlock = async () => {
        if (!passwordInput || isUnlocking) return;
        setGateError('');
        setIsUnlocking(true);
        try {
            const result = await unlock(passwordInput);
            if (result.outcome === 'unlocked') {
                if (result.saved) chats.restore(result.saved);
                setPasswordInput('');
                setWasErased(false);
            } else if (result.outcome === 'wrongPassword') {
                setGateError(labels.aiChatWrongPassword || 'Incorrect password.');
            }
        } catch {
            // The vault cannot be read, or the browser does not encrypt on a page without HTTPS.
            setGateError(labels.aiChatErrorGeneric || 'An unexpected error occurred.');
        } finally {
            setIsUnlocking(false);
        }
    };

    const saveCredential = async (providerAndModel: string, key: string) => {
        const chosenProvider = providerOf(providerAndModel);
        const credential = key || (chosenProvider === KEYLESS_PROVIDER ? OLLAMA_DEFAULT_BASE_URL : '');
        if (!credential) return;
        setHasTypedKey(true);
        await saveKey(chosenProvider, credential);
    };

    const handleSaveSettings = async (choice: AiChoice, key: string) => {
        if (choice.scope === 'conversation') {
            chats.chooseModel(active.id, choice.providerAndModel);
        } else {
            aiStorage.saveProvider(choice.providerAndModel);
            setSharedModel(choice.providerAndModel);
            chats.dropOwnModels();
        }
        await saveCredential(choice.providerAndModel, key);
        setIsSettingsOpen(false);
    };

    /** The dialog closes at once, free for another conversation; the AI changes when its key is stored. */
    const saveConversationAi = async (id: string, ownModel: string | undefined, key: string) => {
        closeConversationAi();
        if (ownModel) await saveCredential(ownModel, key);
        chats.chooseModel(id, ownModel);
    };

    const showChat = () => {
        setIsInfoOpen(false);
        setIsSettingsOpen(false);
        setIsHistoryOpen(false);
    };

    const openConversation = (id: string) => {
        chats.open(id);
        showChat();
    };

    const startConversation = () => {
        chats.start();
        showChat();
    };

    const deleteConversation = (id: string) => {
        cancelMessage(id);
        chats.remove(id);
    };

    const handleFileAttachment = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        chats.attach(active.id, await readAttachment(file));
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const handleSend = () => {
        autoLock.registerActivity();
        if (isLoading) {
            cancelMessage();
        } else {
            setWasErased(false);
            void sendMessage(active.draft.text, [...active.draft.attachments]);
            chats.changeDraft(active.id, { text: '', attachments: [] });
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const { describeModel, configureConversation } = conversationAiControls(Boolean(server), {
        describeModel: (conversation: Conversation) => describeProviderAndModel(conversation.providerAndModel ?? sharedModel, labels),
        configureConversation: setConfiguredId,
    });
    const configured = chatsState.conversations.find(({ id }) => id === configuredId);

    const resetLabels = resolveResetPopupLabels(labels);
    const view = resolveDrawerView({ server, access, vaultState, hasKey, isSettingsOpen, isInfoOpen });
    const views: Record<DrawerView, React.ReactNode> = {
        info: <AiChatInfoPanel labels={labels} settings={settings} onClose={showChat} />,
        server: server && <ServerNotice server={server} access={access} labels={labels} onRetry={checkAgain} />,
        password: vaultState !== 'unlocked' && (
            <VaultGate
                vaultState={vaultState}
                labels={labels}
                passwordInput={passwordInput}
                gateError={gateError}
                isUnlocking={isUnlocking}
                onPasswordChange={setPasswordInput}
                onUnlock={() => void handleUnlock()}
                onRequestReset={() => setIsResetPopupOpen(true)}
            />
        ),
        key: (
            <div className={styles.formArea}>
                <ApiKeyForm
                    // Another conversation, or another AI for this one, is another form.
                    key={`${active.id} ${active.providerAndModel}`}
                    initialChoice={{ providerAndModel, scope: active.providerAndModel ? 'conversation' : 'all' }}
                    savedProviders={savedProviders}
                    onSave={(choice, key) => void handleSaveSettings(choice, key)}
                    onTyping={() => setHasTypedKey(true)}
                    labels={labels}
                />
            </div>
        ),
        chat: <ChatMessages messages={active.messages} isLoading={isLoading} labels={labels} icons={icons} endRef={messagesEndRef} />,
    };

    return (
        <DrawerFrame
            contentRef={drawerContentRef}
            titleId={titleId}
            size={size}
            isExpanded={isExpanded}
            closeLabel={labels.aiChatCloseBtnAriaLabel}
            onClose={onClose}
            dialog={
                <InactivityLockDialog
                    open={autoLock.warningOpen}
                    remaining={autoLock.remaining}
                    labels={eraseOnLock ? eraseDialogLabels(labels) : lockDialogLabels(labels)}
                    onConfirm={autoLock.lockNow}
                    onCancel={autoLock.cancelWarning}
                />
            }
        >
            <div className={styles.header}>
                <div className={styles.headerTitle}>
                    <div className={styles.aiIcon}>
                        {renderIcon(icons.open, "BsRobot")}
                    </div>
                    <h2 id={titleId} className={styles.titleText}>{labels.aiChatTitle}</h2>
                </div>

                <HeaderActions
                    labels={labels}
                    icons={icons}
                    usesOwnKey={!server}
                    canLock={isUnlocked}
                    canReadConversations={server ? access === 'signedIn' : isUnlocked}
                    isChatVisible={view === 'chat'}
                    isInfoOpen={isInfoOpen}
                    isExpanded={isExpanded}
                    onShowChat={showChat}
                    onShowHistory={() => setIsHistoryOpen(true)}
                    onToggleInfo={() => setIsInfoOpen(!isInfoOpen)}
                    onClearChat={() => setIsClearChatPopupOpen(true)}
                    onClearData={() => setIsClearDataPopupOpen(true)}
                    onToggleSettings={() => setIsSettingsOpen(!isSettingsOpen)}
                    onLock={lockSession}
                    onToggleExpanded={() => setIsExpanded(!isExpanded)}
                    onClose={onClose}
                />
            </div>

            <ConfirmPopup
                isOpen={isClearChatPopupOpen}
                title={labels.aiChatClearChatPopupTitle}
                description={labels.aiChatClearChatPopupDesc}
                confirmText={labels.aiChatClearChatConfirmBtn}
                cancelText={labels.aiChatClearChatCancelBtn}
                onConfirm={() => clearMessages()}
                onCancel={() => setIsClearChatPopupOpen(false)}
            />

            <ConfirmPopup
                isOpen={isClearDataPopupOpen}
                title={labels.aiChatClearDataPopupTitle}
                description={labels.aiChatClearDataPopupDesc}
                confirmText={labels.aiChatClearDataConfirmBtn}
                cancelText={labels.aiChatClearDataCancelBtn}
                onConfirm={eraseEverything}
                onCancel={() => setIsClearDataPopupOpen(false)}
            />

            <ConfirmPopup
                isOpen={isResetPopupOpen}
                title={resetLabels.title}
                description={resetLabels.description}
                confirmText={resetLabels.confirmText}
                cancelText={resetLabels.cancelText}
                isDestructive
                onConfirm={eraseEverything}
                onCancel={() => setIsResetPopupOpen(false)}
            />

            {(view === 'chat' || view === 'key') && (
                <ChatTabs state={chatsState} labels={labels} onOpen={openConversation} onClose={chats.close} onStart={startConversation} onConfigure={configureConversation} />
            )}

            {isHistoryOpen && (
                <ChatHistoryDialog
                    conversations={chatsState.conversations}
                    activeId={active.id}
                    language={language}
                    labels={labels}
                    describeModel={describeModel}
                    onOpen={openConversation}
                    onDelete={deleteConversation}
                    onConfigure={configureConversation}
                    onStart={startConversation}
                    isHidden={autoLock.warningOpen}
                    onClose={closeHistory}
                />
            )}

            {configured && (
                <ConversationAiDialog
                    conversation={configured}
                    sharedModel={sharedModel}
                    savedProviders={savedProviders}
                    labels={labels}
                    onSave={(ownModel, key) => void saveConversationAi(configured.id, ownModel, key)}
                    onTyping={() => setHasTypedKey(true)}
                    isHidden={autoLock.warningOpen}
                    onClose={closeConversationAi}
                />
            )}

            <div className={styles.messagesArea}>
                {wasErased && !isInfoOpen && (
                    <output className={styles.erasedNotice} data-testid="ai-chat-erased">
                        {labels.aiChatErasedNotice || 'The conversation and everything the chat kept on this page were erased.'}
                    </output>
                )}
                {views[view]}
            </div>

            {view === 'chat' && (
                <ChatComposer
                    inputValue={active.draft.text}
                    onInputChange={(text) => chats.changeDraft(active.id, { text })}
                    onKeyDown={handleKeyDown}
                    onSend={handleSend}
                    isLoading={isLoading}
                    labels={labels}
                    icons={icons}
                    providerName={providerAndModel}
                    modelName={describeModel?.(active)}
                    pendingAttachments={active.draft.attachments}
                    onClearAttachments={() => chats.changeDraft(active.id, { attachments: [] })}
                    onFileAttachment={handleFileAttachment}
                    fileInputRef={fileInputRef}
                />
            )}
        </DrawerFrame>
    );
};
