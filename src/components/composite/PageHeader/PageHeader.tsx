import type { ReactNode } from 'react';
import './PageHeader.css';

/**
 * Page header (Composite · Figma 887:9082, "Default dashboard header"): Description (+ save status) and
 * Actions on the right. Show breadcrumb=false on every screen since 2026-12-06: the Breadcrumb lives in the
 * Topbar; AppShell renders the page title as a visually hidden <h1>. Below 1024 the actions move to each page's ActionBar.
 */
export interface PageHeaderProps {
  /** Visible page heading (Dashboard: "Welcome back, Sanaz.") */
  heading?: ReactNode;
  description?: ReactNode;
  /** Shorter description below 1024, e.g. "Step 3 of 4 · Sessions" */
  mobileDescription?: ReactNode;
  status?: ReactNode;
  actions?: ReactNode;
}

export function PageHeader({ heading, description, mobileDescription, status, actions }: PageHeaderProps) {
  const both = mobileDescription !== undefined && mobileDescription !== description;
  return (
    <header className="lms-page-header">
      <div className="lms-page-header__heading">
        {heading && <p className="lms-page-header__title">{heading}</p>}
        {(description || mobileDescription || status) && (
          <p className="lms-page-header__description">
            {both ? (
              <>
                {description && <span className="only-desktop">{description}</span>}
                <span className="only-mobile">{mobileDescription}</span>
              </>
            ) : description}
            {status}
          </p>
        )}
      </div>
      {actions && <div className="lms-page-header__actions">{actions}</div>}
    </header>
  );
}
