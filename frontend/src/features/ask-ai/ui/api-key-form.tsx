import React, { useState } from 'react';
import { RadioField } from '@/shared/ui/radio-field';
import styles from './ask-ai-form.module.css';
import { ProviderFields, withSupportedModel } from './provider-fields';

/** Where the chosen AI answers: in every conversation, or only in the one on the screen. */
export type AiChoiceScope = 'all' | 'conversation';

export interface AiChoice {
    providerAndModel: string;
    scope: AiChoiceScope;
}

interface ApiKeyFormProps {
    /** The choice in use, which the form starts from. */
    initialChoice: AiChoice;
    /** Providers whose key is already in the vault. */
    savedProviders?: readonly string[];
    /** Persistence is owned by the parent drawer (encrypted vault), so the
     * form just reports the choice and the key. */
    onSave: (choice: AiChoice, key: string) => void;
    /** The reader started to type a key, which is then something to protect. */
    onTyping?: () => void;
    labels?: Readonly<Record<string, string>>;
}

export const ApiKeyForm: React.FC<ApiKeyFormProps> = ({ initialChoice, savedProviders = [], onSave, onTyping, labels }) => {
    const [key, setKey] = useState('');
    const [provider, setProvider] = useState(() => withSupportedModel(initialChoice.providerAndModel));
    const [scope, setScope] = useState(initialChoice.scope);

    const handleSave = (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        onSave({ providerAndModel: provider, scope }, key);
        setKey('');
    };

    const changeKey = (typed: string) => {
        setKey(typed);
        onTyping?.();
    };

    return (
        <form onSubmit={handleSave} className={styles.formContainer}>
            <div className={styles.formHeader}>
                <h3>{labels?.aiChatConfigTitle || "Configure AI Assistant"}</h3>
                <p>{labels?.aiChatConfigDesc || "Your key stays encrypted in this browser tab only until it closes, NEVER on the server."}</p>
            </div>

            <ProviderFields
                choice={provider}
                onChoiceChange={setProvider}
                credential={key}
                onCredentialChange={changeKey}
                savedProviders={savedProviders}
                labels={labels}
            />

            <RadioField
                legend={labels?.aiChatScopeLabel || 'Use this AI in:'}
                options={[
                    { value: 'all', label: labels?.aiChatScopeAll || 'All conversations' },
                    { value: 'conversation', label: labels?.aiChatScopeConversation || 'Only this conversation' },
                ]}
                value={scope}
                onChange={setScope}
            />

            <div className={styles.formActions}>
                <button
                    type="submit"
                    data-testid="drawer-save-key"
                    className={styles.btnPrimary}
                >
                    {labels?.aiChatSaveStartBtn || "Save & Start Chatting"}
                </button>
            </div>
        </form>
    );
};
