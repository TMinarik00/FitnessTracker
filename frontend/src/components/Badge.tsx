// src/components/Badge.tsx
import React, { ReactNode } from 'react';
import './Badge.scss';

type BadgeVariant = 'primary' | 'secondary' | 'danger' | 'warning' | 'muted';
type BadgeSize = 'sm' | 'md' | 'lg';

interface BadgeProps {
    children: ReactNode;
    variant?: BadgeVariant;
    size?: BadgeSize;
    className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
    children,
    variant = 'muted',
    size = 'md',
    className = '',
}) => (
    <span className={`badge badge--${variant} badge--${size} ${className}`}>
        {children}
    </span>
);
