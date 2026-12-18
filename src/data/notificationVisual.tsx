import type { ReactElement } from 'react';
import { CircleDollarSign, MessageCircle, Star, UserPlus } from 'lucide-react';
import { Bell } from '../components/icons';
import type { NotificationTone } from '../components/core';
import type { NotificationKind } from './mock';

/** Icon + tone per notification kind (Figma Notification item › Leading Icon). */
export function notificationVisual(kind: NotificationKind): { icon: ReactElement; tone: NotificationTone } {
  switch (kind) {
    case 'enrollment': return { icon: <UserPlus />, tone: 'success' };
    case 'message': return { icon: <MessageCircle />, tone: 'info' };
    case 'review': return { icon: <Star />, tone: 'warning' };
    case 'payout': return { icon: <CircleDollarSign />, tone: 'brand' };
    default: return { icon: <Bell />, tone: 'brand' };
  }
}
