import type { ReactNode } from 'react';
import { Breadcrumb, type Crumb } from '../../core';
import './PageHeader.css';

/**
 * Page header (Composite · Figma 887:9082, "Default dashboard header"): Heading (Breadcrumb + Description)
 * and Actions on the right. Every screen uses this one header (Sani, 2026-12-02).
 * The page title is the last breadcrumb item, so the <h1> is visually hidden.
 */
export interface PageHeaderProps {
  title: string;
  breadcrumb: Crumb[];
  description?: ReactNode;
  status?: ReactNode;
  actions?: ReactNode;
  onNavigate?: (to: string) => boolean | void;
}

export function PageHeader({ title, breadcrumb, description, status, actions, onNavigate }: PageHeaderProps) {
  return (
    <header className="lms-page-header">
      <div className="lms-page-header__heading">
        <Breadcrumb items={breadcrumb} onNavigate={onNavigate} />
        <h1 className="visually-hidden">{title}</h1>
        {(description || status) && (
          <p className="lms-page-header__description">
            {description}
            {status}
          </p>
        )}
      </div>
      {actions && <div className="lms-page-header__actions">{actions}</div>}
    </header>
  );
}
