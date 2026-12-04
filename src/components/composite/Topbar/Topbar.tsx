import { useState } from 'react';
import { Bell, Search } from '../../icons';
import { CircleHelp, LogOut, Settings, User } from 'lucide-react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Avatar, IconButton, Input, Menu } from '../../core';
import { useNotifications } from '../../../data/notifications';
import { useToast } from '../../../app/toast';
import './Topbar.css';

/**
 * Topbar (Composite · Figma 248:1857). Show search=true, heading=false on every screen: the page title
 * lives in the Page header (breadcrumb). Search sits on the right (Leading primaryAxisAlignItems=MAX).
 * Notifications opens a Menu with the latest notifications; the Avatar opens the account Menu.
 * Page actions never go here.
 */
export interface TopbarProps {
  showSearch?: boolean;
}

export function Topbar({ showSearch = true }: TopbarProps) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [params, setParams] = useSearchParams();
  const onCourses = pathname === '/courses';
  const [typed, setTyped] = useState('');
  // On Courses the search filters the grid as you type (and shows the ?q= in the URL); elsewhere Enter opens Courses.
  const q = onCourses ? params.get('q') ?? '' : typed;
  const setQ = (v: string) => {
    if (!onCourses) { setTyped(v); return; }
    const next = new URLSearchParams(params);
    if (v) next.set('q', v); else next.delete('q');
    setParams(next, { replace: true });
  };
  const toast = useToast();
  const { items, unread, markRead, markAllRead } = useNotifications();
  return (
    <header className="lms-topbar">
      <div className="lms-topbar__leading">
        {showSearch && (
          <form
            role="search"
            className="lms-topbar__search"
            onSubmit={(e) => {
              e.preventDefault();
              if (!onCourses) { navigate(q ? `/courses?q=${encodeURIComponent(q)}` : '/courses'); setTyped(''); }
            }}
          >
            <Input label="Search courses" hideLabel type="search" value={q} onChange={setQ} placeholder="Search courses…" leadingIcon={<Search />} />
          </form>
        )}
      </div>
      <Menu
        label="Notifications"
        wide
        header={
          <span className="lms-topbar__menu-header">
            Notifications
            {unread > 0 && <button type="button" className="lms-topbar__link" onClick={markAllRead}>Mark all as read</button>}
          </span>
        }
        items={items.slice(0, 4).map((n) => ({
          label: n.title,
          description: `${n.detail} · ${n.time}`,
          trailing: n.unread ? <span className="lms-topbar__dot" aria-label="Unread" /> : undefined,
          onSelect: () => { markRead(n.id); navigate(n.to); },
        }))}
        footer={(close) => (
          <button type="button" className="lms-topbar__link lms-topbar__link--block" onClick={() => { close(); navigate('/notifications'); }}>
            View all notifications
          </button>
        )}
        trigger={(p) => (
          <IconButton {...p} label={unread ? `Notifications, ${unread} unread` : 'Notifications'} icon={<Bell />} indicator={unread > 0} />
        )}
      />
      <Menu
        label="Account"
        header={<span className="lms-topbar__account">Sanaz Kiani<span>Instructor</span></span>}
        items={[
          { label: 'Profile & settings', icon: <User />, onSelect: () => navigate('/settings') },
          { label: 'Payout settings', icon: <Settings />, onSelect: () => navigate('/settings?tab=payouts') },
          { label: 'Help center', icon: <CircleHelp />, onSelect: () => toast.show({ tone: 'info', message: 'Help center opens in a new tab in the real product.' }) },
          { label: 'Sign out', icon: <LogOut />, danger: true, dividerBefore: true, onSelect: () => toast.show({ tone: 'info', message: 'Signed out (prototype). Reload to continue testing.' }) },
        ]}
        trigger={(p) => (
          <button {...p} type="button" className="lms-topbar__avatar-btn" aria-label="Account menu">
            <Avatar name="Sanaz Kiani" size="lg" />
          </button>
        )}
      />
    </header>
  );
}
