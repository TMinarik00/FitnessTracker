// src/components/Input.tsx
import React, { InputHTMLAttributes, TextareaHTMLAttributes, SelectHTMLAttributes, ReactNode } from 'react';
import './Input.scss';

// ─── Input ───────────────────────────────────────────────────────────
interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    hint?: string;
    leftIcon?: ReactNode;
}

export const Input: React.FC<InputProps> = ({
    label,
    error,
    hint,
    leftIcon,
    className = '',
    id,
    ...props
}) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');
    return (
        <div className={`field ${className}`}>
            {label && <label className="field__label" htmlFor={inputId}>{label}</label>}
            <div className={`field__wrap ${leftIcon ? 'field__wrap--icon' : ''}`}>
                {leftIcon && <span className="field__icon">{leftIcon}</span>}
                <input
                    id={inputId}
                    className={`field__input ${error ? 'field__input--error' : ''}`}
                    {...props}
                />
            </div>
            {error && <span className="field__error">{error}</span>}
            {hint && !error && <span className="field__hint">{hint}</span>}
        </div>
    );
};

// ─── Textarea ───────────────────────────────────────────────────────
interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
    label?: string;
    error?: string;
}

export const Textarea: React.FC<TextareaProps> = ({
    label,
    error,
    className = '',
    id,
    ...props
}) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');
    return (
        <div className={`field ${className}`}>
            {label && <label className="field__label" htmlFor={inputId}>{label}</label>}
            <textarea
                id={inputId}
                className={`field__input field__textarea ${error ? 'field__input--error' : ''}`}
                {...props}
            />
            {error && <span className="field__error">{error}</span>}
        </div>
    );
};

// ─── Select ─────────────────────────────────────────────────────────
interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
    label?: string;
    error?: string;
    placeholder?: string;
    options: { value: string; label: string }[];
}

export const Select: React.FC<SelectProps> = ({
    label,
    error,
    placeholder,
    options,
    className = '',
    id,
    ...props
}) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');
    return (
        <div className={`field ${className}`}>
            {label && <label className="field__label" htmlFor={inputId}>{label}</label>}
            <div className="field__select-wrap">
                <select
                    id={inputId}
                    className={`field__select ${error ? 'field__input--error' : ''}`}
                    {...props}
                >
                    {placeholder && <option value="">{placeholder}</option>}
                    {options.map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                </select>
                <span className="field__select-arrow">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="6 9 12 15 18 9" />
                    </svg>
                </span>
            </div>
            {error && <span className="field__error">{error}</span>}
        </div>
    );
};
