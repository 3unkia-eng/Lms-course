import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { NOTIFICATIONS, type AppNotification } from './mock';

/** Notifications shared by the Topbar bell menu and the Notifications page (prototype state, not persisted). */
interface NotificationsValue {
  items: AppNotification[];
  unread: number;
  markRead: (id: string) => void;
  markAllRead: () => void;
  /** A new unread notification arrives (the bell shakes). Used by the demo panel. */
  receive: () => void;
}

const Ctx = createContext<NotificationsValue | null>(null);

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState(NOTIFICATIONS);
  const markRead = useCallback((id: string) => setItems((l) => l.map((n) => (n.id === id ? { ...n, unread: false } : n))), []);
  const markAllRead = useCallback(() => setItems((l) => l.map((n) => ({ ...n, unread: false }))), []);
  const receive = useCallback(() => setItems((l) => [
    { id: `n-new-${Date.now()}`, kind: 'message', title: 'New message from Reza Karimi', detail: 'Thanks, that helped a lot!', time: 'Just now', unread: true, to: '/messages' },
    ...l,
  ]), []);
  const value = useMemo(() => ({ items, unread: items.filter((n) => n.unread).length, markRead, markAllRead, receive }), [items, markRead, markAllRead, receive]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useNotifications() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useNotifications needs NotificationsProvider');
  return v;
}
