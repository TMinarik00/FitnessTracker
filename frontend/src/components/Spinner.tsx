// src/components/Spinner.tsx
import React from 'react';
import './Spinner.scss';

interface SpinnerProps {
    size?: 'sm' | 'md' | 'lg';
    className?: string;
    fullPage?: boolean;
    label?: string;
}

export const Spinner: React.FC<SpinnerProps> = ({
    size = 'md',
    className = '',
    fullPage = false,
    label = 'Loading...',
}) => {
    const spinner = (
        <div className={`spinner spinner--${size} ${className}`} aria-label={label} role="status">
            <div className="spinner__circle" />
        </div>
    );

    if (fullPage) {
        return (
            <div className="spinner-page">
                {spinner}
                {label && <p className="spinner-page__label">{label}</p>}
            </div>
        );
    }

    return spinner;
};
