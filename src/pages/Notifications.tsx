import { useState } from 'react';
import { BellOff, CheckCheck, CircleDollarSign, MessageCircle, Star, UserPlus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Bell } from '../components/icons';
import { AppShell } from '../components/composite';
import { Button, Card, EmptyState, Tabs } from '../components/core';
import { useNotifications } from '../data/notifications';
import type { NotificationKind } from '../data/mock';
import './pages.css';
import './pages-extra.css';
import { DemoRegion } from '../features/demo/DemoRegion';

/** All notifications (Topbar bell › View all). Tabs All / Unread, Mark all as read, rows open the related page. */
const ICON: Record<NotificationKind, typeof Bell> = {
  enrollment: UserPlus as typeof Bell,
  message: MessageCircle as typeof Bell,
  review: Star as typeof Bell,
  payout: CircleDollarSign as typeof Bell,
  system: Bell,
};

export default function Notifications() {
  const navigate = useNavigate();
  const { items, unread, markRead, markAllRead } = useNotifications();
  const [tab, setTab] = useState<'all' | 'unread'>('all');
  const list = items.filter((n) => tab === 'all' || n.unread);
  return (
    <AppShell
      title="Notifications"
      subtitle={unread ? `${unread} unread` : 'You’re all caught up.'}
      actions={<Button appearance="outlined" intent="neutral" leadingIcon={<CheckCheck />} onClick={markAllRead} disabled={!unread}>Mark all as read</Button>}
    >
      <Tabs<'all' | 'unread'>
        label="Filter notifications"
        value={tab}
        onChange={setTab}
        panelId="notif-panel"
        items={[{ value: 'all', label: 'All', count: items.length }, { value: 'unread', label: 'Unread', count: unread }]}
      />
      <DemoRegion id="notifications.list" skeletonKind="notifications" group="Notifications" label="Notifications" emptyTitle="No notifications yet" emptyDescription="New enrollments, messages and payouts will show up here." errorTitle="We couldn’t load your notifications">
      <Card>
        <div id="notif-panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
          {list.length === 0 ? (
            <EmptyState illustration="empty" icon={<BellOff />} title="No unread notifications" description="New enrollments, messages and payouts will show up here." />
          ) : (
            <ul className="notif-list">
              {list.map((n) => {
                const Icon = ICON[n.kind];
                return (
                  <li key={n.id}>
                    <button type="button" className={n.unread ? 'notif notif--unread' : 'notif'} onClick={() => { markRead(n.id); navigate(n.to); }}>
                      <span className="notif__icon" aria-hidden><Icon /></span>
                      <span className="notif__text">
                        <span className="notif__title">{n.title}</span>
                        <span className="notif__detail">{n.detail}</span>
                      </span>
                      <span className="notif__time">{n.time}</span>
                      {n.unread && <span className="notif__dot" aria-label="Unread" />}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </Card>
      </DemoRegion>
    </AppShell>
  );
}
