import type { ReactNode } from 'react';
import { cx } from '../../../lib/cx';
import './NotificationItem.css';

/**
 * Notification item (Core · Figma Notification item): Leading Icon tile (tone by kind), Title, Detail, Time and an
 * Unread dot. Used in the bell panel and on the Notifications page. Tone: brand | info | success | warning | error.
 */
export type NotificationTone = 'brand' | 'info' | 'success' | 'warning' | 'error';

export interface NotificationItemProps {
  icon: ReactNode;
  tone?: NotificationTone;
  title: string;
  detail: string;
  time: string;
  unread?: boolean;
}

export function NotificationItem({ icon, tone = 'brand', title, detail, time, unread }: NotificationItemProps) {
  return (
    <span className={cx('lms-notification-item', unread && 'lms-notification-item--unread')}>
      <span className={`lms-notification-item__icon lms-notification-item__icon--${tone}`} aria-hidden>{icon}</span>
      <span className="lms-notification-item__text">
        <span className="lms-notification-item__title">{title}</span>
        <span className="lms-notification-item__detail">{detail}</span>
      </span>
      <span className="lms-notification-item__meta">
        <span className="lms-notification-item__time">{time}</span>
        {unread && <span className="lms-notification-item__dot" role="img" aria-label="Unread" />}
      </span>
    </span>
  );
}
