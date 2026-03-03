// src/components/Grid.tsx
import React, { ReactNode } from 'react';
import './common.css';

interface GridProps {
    children: ReactNode;
    cols?: 1 | 2 | 4;
    className?: string;
    style?: React.CSSProperties;
}

export const Grid: React.FC<GridProps> = ({ children, cols = 4, className = '', style }) => {
    return (
        <div className={`grid grid-cols-${cols} ${className}`} style={style}>
            {children}
        </div>
    );
};

export const Container: React.FC<{ children: ReactNode; className?: string; style?: React.CSSProperties }> = ({ children, className = '', style }) => (
    <div className={`container ${className}`} style={style}>{children}</div>
);
