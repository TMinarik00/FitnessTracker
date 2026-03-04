// src/components/Grid.tsx
import React, { ReactNode } from 'react';
import './Grid.scss';

type Cols = 1 | 2 | 3 | 4;

interface GridProps {
    children: ReactNode;
    cols?: Cols;
    auto?: boolean;
    className?: string;
    style?: React.CSSProperties;
}

export const Grid: React.FC<GridProps> = ({
    children,
    cols = 4,
    auto = false,
    className = '',
    style,
}) => (
    <div
        className={`grid ${auto ? 'grid--auto' : `grid--cols-${cols}`} ${className}`}
        style={style}
    >
        {children}
    </div>
);

interface PageContainerProps {
    children: ReactNode;
    className?: string;
    style?: React.CSSProperties;
}

export const Container: React.FC<PageContainerProps> = ({ children, className = '', style }) => (
    <div className={`page-container ${className}`} style={style}>{children}</div>
);

interface PageHeaderProps {
    title: string;
    subtitle?: string;
    actions?: ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({ title, subtitle, actions }) => (
    <div className="page-header">
        <div className="page-header__title-group">
            <h1 className="page-header__title">{title}</h1>
            {subtitle && <p className="page-header__subtitle">{subtitle}</p>}
        </div>
        {actions && <div className="page-header__actions">{actions}</div>}
    </div>
);
