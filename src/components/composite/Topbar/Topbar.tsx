import { useOwnPhoto, useProfile } from '../../../data/profilePhoto';
import { useEffect, useRef, useState } from 'react';
import { Bell, Close as MenuClose, Search } from '../../icons';
import { CircleHelp, LogOut, Sparkles, Menu as MenuIcon, Settings, User } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { GlobalSearch } from '../../../features/search/GlobalSearch';
import { Avatar, Breadcrumb, IconButton, Menu, NotificationItem, type Crumb } from '../../core';
import { useNotifications } from '../../../data/notifications';
import { notificationVisual } from '../../../data/notificationVisual';
import { useToast } from '../../../app/toast';
import { useTour } from '../../../features/tour/TourProvider';
import './Topbar.css';

/**
 * Topbar (Composite · Figma 248:1857). Show breadcrumb=true on every screen (2026-12-06): the Breadcrumb sits
 * on the left, global search on the right (Courses, Students, Sessions), then Notifications and the account Avatar. Below 1024 (Show menu,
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
  const ownPhoto = useOwnPhoto();
  const { name: ownName } = useProfile();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const toast = useToast();
  const tour = useTour();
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
  const searchRef = useRef<HTMLInputElement>(null);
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
        <div role="search" className="lms-topbar__search" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setSearching(false); }}>
          <GlobalSearch ref={searchRef} onDone={() => setSearching(false)} />
        </div>
      )}
      {showSearch && (
        <span className="lms-topbar__search-btn">
          <IconButton
            appearance="ghost"
            label={searching ? 'Close search' : 'Search'}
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
        header={<span className="lms-topbar__account">{ownName}<span>Instructor</span></span>}
        items={[
          { label: 'Profile & settings', icon: <User />, onSelect: () => navigate('/settings') },
          { label: 'Payout settings', icon: <Settings />, onSelect: () => navigate('/settings?tab=payouts') },
          { label: 'Take the tour', icon: <Sparkles />, onSelect: () => tour.start() },
          { label: 'Help center', icon: <CircleHelp />, onSelect: () => toast.show({ tone: 'info', message: 'Help center opens in a new tab in the real product.' }) },
          { label: 'Sign out', icon: <LogOut />, danger: true, dividerBefore: true, onSelect: () => toast.show({ tone: 'info', message: 'Signed out (prototype). Reload to continue testing.' }) },
        ]}
        trigger={(p) => (
          <button {...p} type="button" className="lms-topbar__avatar-btn" aria-label="Account menu">
            <Avatar name={ownName} src={ownPhoto} size="lg" />
          </button>
        )}
      />
    </header>
  );
}
