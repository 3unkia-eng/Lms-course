import type { ReactNode } from 'react';
import { cx } from '../../../lib/cx';
import emptyArt from '../../../assets/illustrations/empty.svg?raw';
import errorArt from '../../../assets/illustrations/error.svg?raw';
import firstArt from '../../../assets/illustrations/first.svg?raw';
import './EmptyState.css';

/** Blob illustrations from Figma (Illustration/Empty drafts 1173:8708, Load error 1173:8714, First course 1173:8720). Fills follow --illustration-* tokens. */
const ART = { empty: emptyArt, error: errorArt, first: firstArt } as const;
export type EmptyIllustration = keyof typeof ART;

/** Empty state (Core · Figma 263:1947). Title, Description, Illustration or Icon, optional Action. */
export interface EmptyStateProps {
  /** Small icon in a tinted circle; used when there is no illustration */
  icon?: ReactNode;
  /** Blob illustration (Figma "Show illustration"). Load errors use `error` by default. */
  illustration?: EmptyIllustration;
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  tone?: 'brand' | 'error';
  className?: string;
}

export function EmptyState({ icon, illustration, title, description, action, tone = 'brand', className }: EmptyStateProps) {
  const art = illustration ?? (tone === 'error' ? 'error' : undefined);
  return (
    <div className={cx('lms-empty', `lms-empty--${tone}`, className)} role={tone === 'error' ? 'alert' : 'status'}>
      {art ? (
        <span className="lms-empty__art" aria-hidden dangerouslySetInnerHTML={{ __html: ART[art] }} />
      ) : (
        <span className="lms-empty__icon" aria-hidden>{icon}</span>
      )}
      <div className="lms-empty__text">
        <h2 className="lms-empty__title">{title}</h2>
        {description && <p className="lms-empty__description">{description}</p>}
      </div>
      {action}
    </div>
  );
}
