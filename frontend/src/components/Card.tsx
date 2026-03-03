// src/components/Card.tsx
import React, { ReactNode } from 'react';
import './common.css';

interface CardProps {
    children: ReactNode;
    className?: string;
    onClick?: () => void;
}

export const Card: React.FC<CardProps> = ({ children, className = '', onClick }) => {
    return (
        <div className={`card ${className}`} onClick={onClick} style={{ cursor: onClick ? 'pointer' : 'default' }}>
            {children}
        </div>
    );
};

export const CardContent: React.FC<{ children: ReactNode; className?: string }> = ({ children, className = '' }) => (
    <div className={`card-content ${className}`} style={{ flexGrow: 1 }}>{children}</div>
);

export const CardHeader: React.FC<{ children: ReactNode; className?: string }> = ({ children, className = '' }) => (
    <div className={`card-header ${className}`} style={{ marginBottom: '1rem' }}>{children}</div>
);
