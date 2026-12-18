import { useState } from 'react';
import { BellOff, CheckCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AppShell } from '../components/composite';
import { Button, Card, EmptyState, NotificationItem, Tabs } from '../components/core';
import { useNotifications } from '../data/notifications';
import { notificationVisual } from '../data/notificationVisual';
import './pages.css';
import './pages-extra.css';
import { DemoRegion } from '../features/demo/DemoRegion';

/** All notifications (Topbar bell › View all). Tabs All / Unread, Mark all as read, rows open the related page. */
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
                const v = notificationVisual(n.kind);
                return (
                  <li key={n.id}>
                    <button type="button" className={n.unread ? 'notif notif--unread' : 'notif'} onClick={() => { markRead(n.id); navigate(n.to); }}>
                      <NotificationItem icon={v.icon} tone={v.tone} title={n.title} detail={n.detail} time={n.time} unread={n.unread} />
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
