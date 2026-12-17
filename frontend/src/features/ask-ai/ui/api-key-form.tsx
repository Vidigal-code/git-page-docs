import React, { useId, useMemo, useState } from 'react';
import { DropdownSelector } from '@/shared/ui/dropdown-selector';
import styles from '../../../widgets/ai-chat-drawer/ui/ai-chat.module.css';
import { buildProviderModelOptions, getProviderInputPlaceholder, normalizeProviderAndModel } from '@/shared/config/ai-config';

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

/** "provider:model" with a model the catalog still serves (a retired one becomes the default). */
function withSupportedModel(providerAndModel: string): string {
    const { provider, model } = normalizeProviderAndModel(providerAndModel);
    return `${provider}:${model}`;
}

interface ScopeFieldProps {
    scope: AiChoiceScope;
    onChange: (scope: AiChoiceScope) => void;
    labels?: Readonly<Record<string, string>>;
}

function ScopeField({ scope, onChange, labels }: Readonly<ScopeFieldProps>) {
    const options: readonly { value: AiChoiceScope; label: string }[] = [
        { value: 'all', label: labels?.aiChatScopeAll || 'All conversations' },
        { value: 'conversation', label: labels?.aiChatScopeConversation || 'Only this conversation' },
    ];
    return (
        <fieldset className={styles.scopeField}>
            <legend>{labels?.aiChatScopeLabel || 'Use this AI in:'}</legend>
            {options.map(({ value, label }) => (
                <label key={value} className={styles.scopeOption}>
                    <input type="radio" name="ai-chat-scope" value={value} checked={scope === value} onChange={() => onChange(value)} />
                    {label}
                </label>
            ))}
        </fieldset>
    );
}

export const ApiKeyForm: React.FC<ApiKeyFormProps> = ({ initialChoice, savedProviders = [], onSave, onTyping, labels }) => {
    const hintId = useId();
    const [key, setKey] = useState('');
    const [provider, setProvider] = useState(() => withSupportedModel(initialChoice.providerAndModel));
    const [scope, setScope] = useState(initialChoice.scope);
    // The picker lists exactly what the shared provider catalog serves today,
    // through the same theme-aware dropdown as the language and theme selectors
    // (a native <select> popup ignores the theme).
    const options = useMemo(
        () => buildProviderModelOptions(labels ?? {}).map((option) => ({ id: option.value, label: option.label })),
        [labels],
    );
    const providerLabel: string = labels?.aiChatProviderLabel || "Provider:";
    const providerPickerName = providerLabel.replace(/:\s*$/, '');

    const handleSave = (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        onSave({ providerAndModel: provider, scope }, key);
        setKey('');
    };

    const isOllama = provider.startsWith('ollama');
    const hasSavedKey = !isOllama && savedProviders.includes(normalizeProviderAndModel(provider).provider);

    return (
        <form onSubmit={handleSave} className={styles.formContainer}>
            <div className={styles.formHeader}>
                <h3>{labels?.aiChatConfigTitle || "Configure AI Assistant"}</h3>
                <p>{labels?.aiChatConfigDesc || "Your key stays encrypted in this browser tab only until it closes, NEVER on the server."}</p>
            </div>

            <div className={styles.formGroup}>
                <span>{providerLabel}</span>
                <div className={styles.providerSelect} data-testid="drawer-provider-select">
                    <DropdownSelector
                        label={providerPickerName}
                        closeLabel={labels?.aiChatCloseBtnAriaLabel}
                        options={options}
                        selectedId={provider}
                        onSelect={setProvider}
                        className={styles.formSelect}
                    />
                </div>
            </div>

            <label className={styles.formGroup}>
                {isOllama
                    ? labels?.aiChatOllamaUrlLabel || "Ollama API URL (leave blank for local):"
                    : labels?.aiChatApiKeyLabel || "API Key (leave blank for local AI):"}
                <input
                    data-testid="drawer-apikey-input"
                    type={isOllama ? "url" : "password"}
                    value={key}
                    onChange={e => {
                        setKey(e.target.value);
                        onTyping?.();
                    }}
                    className={styles.formInput}
                    placeholder={getProviderInputPlaceholder(provider)}
                    autoComplete="off"
                    required={!isOllama && !hasSavedKey}
                    aria-describedby={hasSavedKey ? hintId : undefined}
                />
            </label>
            {hasSavedKey && (
                <small id={hintId} className={styles.formHint}>
                    {labels?.aiChatSavedKeyHint || 'A key is already saved for this provider. Leave the field blank to keep it.'}
                </small>
            )}

            <ScopeField scope={scope} onChange={setScope} labels={labels} />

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
