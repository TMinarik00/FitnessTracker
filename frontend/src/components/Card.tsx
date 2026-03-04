// src/components/Card.tsx
import React, { ReactNode } from 'react';
import './Card.scss';

interface CardProps {
    children: ReactNode;
    className?: string;
    onClick?: () => void;
    variant?: 'default' | 'stat' | 'glow';
}

export const Card: React.FC<CardProps> = ({
    children,
    className = '',
    onClick,
    variant = 'default',
}) => (
    <div
        className={`card ${variant !== 'default' ? `card--${variant}` : ''} ${className}`}
        onClick={onClick}
        style={{ cursor: onClick ? 'pointer' : 'default' }}
    >
        {children}
    </div>
);

export const CardContent: React.FC<{ children: ReactNode; className?: string }> = ({
    children,
    className = '',
}) => <div className={`card-content ${className}`}>{children}</div>;

export const CardHeader: React.FC<{ children: ReactNode; className?: string }> = ({
    children,
    className = '',
}) => <div className={`card-header ${className}`}>{children}</div>;

export const CardFooter: React.FC<{ children: ReactNode; className?: string }> = ({
    children,
    className = '',
}) => <div className={`card-footer ${className}`}>{children}</div>;
