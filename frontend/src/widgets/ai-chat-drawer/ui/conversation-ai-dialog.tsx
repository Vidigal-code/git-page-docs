import React, { useState } from 'react';
import { ProviderFields, withSupportedModel } from '../../../features/ask-ai/ui/provider-fields';
import { conversationTitle, type Conversation } from '../../../features/ask-ai/model/conversations';
import { describeProviderAndModel } from '../../../shared/config/ai-config';
import { RadioField } from '../../../shared/ui/radio-field';
import { resolveConversationCopy } from './ai-chat-conversation-copy';
import { ChatDialog } from './chat-dialog';
import formStyles from '../../../features/ask-ai/ui/ask-ai-form.module.css';
import styles from './conversation-ai-dialog.module.css';

interface ConversationAiDialogProps {
    conversation: Conversation;
    /** "provider:model" of the conversations that did not choose one. */
    sharedModel: string;
    savedProviders: readonly string[];
    labels: Readonly<Record<string, string>>;
    /** Without a model, the conversation goes back to the one of all. */
    onSave: (providerAndModel: string | undefined, key: string) => void;
    /** The reader started to type a key, which is then something to protect. */
    onTyping: () => void;
    /** Something has to be over it: it leaves the screen and keeps what was typed. */
    isHidden?: boolean;
    onClose: () => void;
}

/** Chooses the AI of one conversation, which may change between a question and the next. */
export function ConversationAiDialog({ conversation, sharedModel, savedProviders, labels, onSave, onTyping, isHidden, onClose }: Readonly<ConversationAiDialogProps>) {
    const copy = resolveConversationCopy(labels);
    const [source, setSource] = useState<'shared' | 'own'>(conversation.providerAndModel ? 'own' : 'shared');
    const [choice, setChoice] = useState(() => withSupportedModel(conversation.providerAndModel ?? sharedModel));
    const [key, setKey] = useState('');

    const handleSave = (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (source === 'own') onSave(choice, key);
        else onSave(undefined, '');
    };

    const changeKey = (typed: string) => {
        setKey(typed);
        onTyping();
    };

    return (
        <ChatDialog title={copy.aiChatConversationAiTitle} closeLabel={labels.menuCloseLabel} testId="ai-chat-conversation-ai" isHidden={isHidden} onClose={onClose}>
            <form onSubmit={handleSave} className={styles.form}>
                <p className={styles.subject}>{conversationTitle(conversation) || copy.aiChatUntitledChat}</p>
                <RadioField
                    legend={copy.aiChatConversationAiLabel}
                    options={[
                        { value: 'shared', label: `${copy.aiChatConversationAiShared} (${describeProviderAndModel(sharedModel, labels)})` },
                        { value: 'own', label: copy.aiChatConversationAiOwn },
                    ]}
                    value={source}
                    onChange={setSource}
                />
                {source === 'own' && (
                    <ProviderFields
                        choice={choice}
                        onChoiceChange={setChoice}
                        credential={key}
                        onCredentialChange={changeKey}
                        savedProviders={savedProviders}
                        labels={labels}
                        listsInDialog
                    />
                )}
                <small className={formStyles.formHint}>{copy.aiChatConversationAiHint}</small>
                <button type="submit" className={formStyles.btnPrimary}>{copy.aiChatConversationAiSaveBtn}</button>
            </form>
        </ChatDialog>
    );
}
