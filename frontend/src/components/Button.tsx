// src/components/Button.tsx
import React, { ReactNode, ButtonHTMLAttributes } from 'react';
import './common.css';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    children: ReactNode;
    variant?: 'primary' | 'secondary';
    startIcon?: ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
    children,
    variant = 'primary',
    startIcon,
    className = '',
    ...props
}) => {
    return (
        <button className={`btn btn-${variant} ${className}`} {...props}>
            {startIcon && <span className="btn-icon">{startIcon}</span>}
            {children}
        </button>
    );
};
