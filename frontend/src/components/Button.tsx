// src/components/Button.tsx
import React, { ReactNode, ButtonHTMLAttributes } from 'react';
import './Button.scss';

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    children: ReactNode;
    variant?: ButtonVariant;
    size?: ButtonSize;
    startIcon?: ReactNode;
    endIcon?: ReactNode;
    fullWidth?: boolean;
    iconOnly?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
    children,
    variant = 'primary',
    size = 'md',
    startIcon,
    endIcon,
    fullWidth = false,
    iconOnly = false,
    className = '',
    ...props
}) => {
    const classes = [
        'btn',
        `btn--${variant}`,
        size !== 'md' ? `btn--${size}` : '',
        fullWidth ? 'btn--full' : '',
        iconOnly ? 'btn--icon' : '',
        className,
    ].filter(Boolean).join(' ');

    return (
        <button className={classes} {...props}>
            {startIcon && <span className="btn__icon">{startIcon}</span>}
            {!iconOnly && children}
            {endIcon && <span className="btn__icon">{endIcon}</span>}
        </button>
    );
};
