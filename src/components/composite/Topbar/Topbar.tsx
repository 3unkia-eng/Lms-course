import { useEffect, useRef, useState } from 'react';
import { Bell, Close as MenuClose, Search } from '../../icons';
import { CircleHelp, LogOut, Menu as MenuIcon, Settings, User } from 'lucide-react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Avatar, photoFor, Breadcrumb, IconButton, Input, Menu, NotificationItem, type Crumb } from '../../core';
import { useNotifications } from '../../../data/notifications';
import { notificationVisual } from '../../../data/notificationVisual';
import { useToast } from '../../../app/toast';
import './Topbar.css';

/**
 * Topbar (Composite · Figma 248:1857). Show breadcrumb=true on every screen (2026-12-06): the Breadcrumb sits
 * on the left, search on the right, then Notifications and the account Avatar. Below 1024 (Show menu,
 * Show search button) a menu button opens the drawer and search collapses into an icon button.
 * Below 768 the breadcrumb shows the current page only, truncated. Page actions never go here.
 */
export interface TopbarProps {
  showSearch?: boolean;
  breadcrumb?: Crumb[];
  /** Intercepts breadcrumb links (return false to cancel), e.g. leave-confirmation inside the wizard */
  onNavigate?: (to: string) => boolean | void;
  /** Opens the navigation drawer (shown below 1024) */
  onMenu?: () => void;
}

export function Topbar({ showSearch = true, breadcrumb, onNavigate, onMenu }: TopbarProps) {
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
  // New notification arrives (unread goes up): the bell shakes once.
  const [ring, setRing] = useState(false);
  const prevUnread = useRef(unread);
  useEffect(() => {
    if (unread > prevUnread.current) { setRing(false); const t = setTimeout(() => setRing(true), 0); prevUnread.current = unread; return () => clearTimeout(t); }
    prevUnread.current = unread;
  }, [unread]);
  // Small screens: the search icon button swaps the breadcrumb for the search field.
  const [searching, setSearching] = useState(false);
  const searchRef = useRef<HTMLInputElement & HTMLTextAreaElement & HTMLSelectElement>(null);
  useEffect(() => setSearching(false), [pathname]);
  useEffect(() => { if (searching) searchRef.current?.focus(); }, [searching]);
  return (
    <header className={searching ? 'lms-topbar lms-topbar--searching' : 'lms-topbar'}>
      {onMenu && (
        <span className="lms-topbar__menu">
          <IconButton appearance="ghost" label="Open menu" icon={<MenuIcon />} onClick={onMenu} />
        </span>
      )}
      <div className="lms-topbar__leading">
        {breadcrumb && <Breadcrumb items={breadcrumb} onNavigate={onNavigate} />}
      </div>
      {showSearch && (
        <form
          role="search"
          className="lms-topbar__search"
          onSubmit={(e) => {
            e.preventDefault();
            if (!onCourses) { navigate(q ? `/courses?q=${encodeURIComponent(q)}` : '/courses'); setTyped(''); }
          }}
          onBlur={(e) => { if (!q && !e.currentTarget.contains(e.relatedTarget as Node | null)) setSearching(false); }}
        >
          <Input label="Search courses" hideLabel type="search" value={q} onChange={setQ} placeholder="Search courses…" leadingIcon={<Search />} ref={searchRef} />
        </form>
      )}
      {showSearch && (
        <span className="lms-topbar__search-btn">
          <IconButton
            appearance="ghost"
            label={searching ? 'Close search' : 'Search courses'}
            icon={searching ? <MenuClose /> : <Search />}
            onClick={() => setSearching((v) => !v)}
          />
        </span>
      )}
      <Menu
        label="Notifications"
        wide
        panel
        header={
          <span className="lms-topbar__menu-header">
            Notifications
            {unread > 0 && <button type="button" className="lms-topbar__link" onClick={markAllRead}>Mark all as read</button>}
          </span>
        }
        items={items.slice(0, 5).map((n) => {
          const v = notificationVisual(n.kind);
          return {
            label: n.title,
            content: <NotificationItem icon={v.icon} tone={v.tone} title={n.title} detail={n.detail} time={n.time} unread={n.unread} />,
            onSelect: () => { markRead(n.id); navigate(n.to); },
          };
        })}
        footer={(close) => (
          <button type="button" className="lms-topbar__link lms-topbar__link--block" onClick={() => { close(); navigate('/notifications'); }}>
            View all notifications
          </button>
        )}
        trigger={(p) => (
          <IconButton {...p} className={ring ? 'lms-topbar__bell lms-topbar__bell--ring' : 'lms-topbar__bell'} onAnimationEnd={() => setRing(false)} label={unread ? `Notifications, ${unread} unread` : 'Notifications'} icon={<Bell />} indicator={unread > 0} />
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
            <Avatar name="Sanaz Kiani" src={photoFor('Sanaz Kiani')} size="lg" />
          </button>
        )}
      />
    </header>
  );
}
