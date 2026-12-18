import React, { useId } from 'react';
import styles from './radio-field.module.css';

interface RadioFieldProps<Value extends string> {
    legend: string;
    options: readonly { readonly value: Value; readonly label: string }[];
    value: Value;
    onChange: (value: Value) => void;
}

/** One choice among a few, all of them visible. */
export function RadioField<Value extends string>({ legend, options, value, onChange }: Readonly<RadioFieldProps<Value>>) {
    const name = useId();
    return (
        <fieldset className={styles.field}>
            <legend>{legend}</legend>
            {options.map((option) => (
                <label key={option.value} className={styles.option}>
                    <input type="radio" name={name} value={option.value} checked={option.value === value} onChange={() => onChange(option.value)} />
                    {option.label}
                </label>
            ))}
        </fieldset>
    );
}
