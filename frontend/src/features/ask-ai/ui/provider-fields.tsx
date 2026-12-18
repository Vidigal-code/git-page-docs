import React, { useId, useMemo } from 'react';
import { DropdownSelector } from '@/shared/ui/dropdown-selector';
import styles from './ask-ai-form.module.css';
import { buildProviderModelOptions, getProviderInputPlaceholder, normalizeProviderAndModel } from '@/shared/config/ai-config';

/** "provider:model" with a model the catalog still serves (a retired one becomes the default). */
export function withSupportedModel(providerAndModel: string): string {
    const { provider, model } = normalizeProviderAndModel(providerAndModel);
    return `${provider}:${model}`;
}

interface ProviderFieldsProps {
    /** "provider:model" being chosen. */
    choice: string;
    onChoiceChange: (providerAndModel: string) => void;
    credential: string;
    onCredentialChange: (credential: string) => void;
    /** Providers whose key is already in the vault. */
    savedProviders: readonly string[];
    labels?: Readonly<Record<string, string>>;
    /** The place scrolls and would cut a dropdown, so the AIs are listed in a dialog. */
    listsInDialog?: boolean;
}

/** Which AI answers, and its key when it is not saved yet. */
export function ProviderFields({ choice, onChoiceChange, credential, onCredentialChange, savedProviders, labels, listsInDialog }: Readonly<ProviderFieldsProps>) {
    const hintId = useId();
    // The picker lists exactly what the shared provider catalog serves today,
    // through the same theme-aware dropdown as the language and theme selectors
    // (a native <select> popup ignores the theme).
    const options = useMemo(
        () => buildProviderModelOptions(labels ?? {}).map((option) => ({ id: option.value, label: option.label })),
        [labels],
    );
    const providerLabel = labels?.aiChatProviderLabel || 'Provider:';
    const isOllama = choice.startsWith('ollama');
    const hasSavedKey = !isOllama && savedProviders.includes(normalizeProviderAndModel(choice).provider);

    return (
        <>
            <div className={styles.formGroup}>
                <span>{providerLabel}</span>
                <div className={styles.providerSelect} data-testid="drawer-provider-select">
                    <DropdownSelector
                        label={providerLabel.replace(/:\s*$/, '')}
                        closeLabel={labels?.aiChatCloseBtnAriaLabel}
                        options={options}
                        selectedId={choice}
                        onSelect={onChoiceChange}
                        alwaysModal={listsInDialog}
                        className={styles.formSelect}
                    />
                </div>
            </div>

            <label className={styles.formGroup}>
                {isOllama
                    ? labels?.aiChatOllamaUrlLabel || 'Ollama API URL (leave blank for local):'
                    : labels?.aiChatApiKeyLabel || 'API Key (leave blank for local AI):'}
                <input
                    data-testid="drawer-apikey-input"
                    type={isOllama ? 'url' : 'password'}
                    value={credential}
                    onChange={(e) => onCredentialChange(e.target.value)}
                    className={styles.formInput}
                    placeholder={getProviderInputPlaceholder(choice)}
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
        </>
    );
}
