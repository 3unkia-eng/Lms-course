import { useOwnPhoto, useProfile } from '../../../data/profilePhoto';
import { BarChart3, Calendar, ChevronLeft, ChevronRight, BookOpen, Banknote, GraduationCap, LayoutGrid, MessageCircle, Users } from '../../icons';
import type { ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Avatar, IconButton, photoFor, NavItem, Tooltip } from '../../core';
import { cx } from '../../../lib/cx';
import './Sidebar.css';

/**
 * Sidebar (Composite · Figma 497:7995). Built from Nav item + Avatar.
 * Figma variant `Active item` = the active Nav item; by default it follows the route.
 * Desktop ≥ 1024 only; below that AppShell shows it as a drawer.
 */
export interface SidebarProps {
  userName?: string;
  userRole?: string;
  onNavigate?: () => void;
  /** Figma `Active item`. Defaults to the page that matches the route. */
  activeItem?: SidebarItem;
  /** Intercepts navigation (return false to stay), e.g. the leave-confirmation inside the course wizard */
  guard?: (to: string) => boolean | void;
  /** Figma `Width=collapsed`: icon-only rail. Desktop only; the drawer is always expanded. */
  collapsed?: boolean;
  /** Shows the collapse / expand toggle on the sidebar edge under the Topbar line (Figma Toggle). Omit in the mobile drawer. */
  onToggleCollapsed?: () => void;
}

export type SidebarItem = 'Dashboard' | 'Courses' | 'Schedule' | 'Students' | 'Messages' | 'Analytics' | 'Earnings';

const NAV: { to: string; label: SidebarItem; icon: ReactNode; end?: boolean }[] = [
  { to: '/', label: 'Dashboard', icon: <LayoutGrid />, end: true },
  { to: '/courses', label: 'Courses', icon: <BookOpen /> },
  { to: '/schedule', label: 'Schedule', icon: <Calendar /> },
  { to: '/students', label: 'Students', icon: <Users /> },
  { to: '/messages', label: 'Messages', icon: <MessageCircle /> },
  { to: '/analytics', label: 'Analytics', icon: <BarChart3 /> },
  { to: '/earnings', label: 'Earnings', icon: <Banknote /> },
];

export function Sidebar({ userName, userRole = 'Instructor', onNavigate, activeItem, guard, collapsed = false, onToggleCollapsed }: SidebarProps) {
  const ownPhoto = useOwnPhoto();
  const profile = useProfile();
  userName = userName ?? profile.name;
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const fromRoute = (to: string) => (to === '/' ? pathname === '/' : pathname.startsWith(to));
  const toggleLabel = collapsed ? 'Expand sidebar' : 'Collapse sidebar';
  const openProfile = () => { onNavigate?.(); if (guard?.('/settings') !== false) navigate('/settings'); };
  return (
    <aside id="app-sidebar" className={cx('lms-sidebar', collapsed && 'lms-sidebar--collapsed')}>
      <div className="lms-sidebar__header">
        <div className="lms-sidebar__logo">
          <span className="lms-sidebar__logo-mark" aria-hidden><GraduationCap /></span>
          <span className="lms-sidebar__logo-text">Academy</span>
        </div>
      </div>
      {onToggleCollapsed && (
        <span className="lms-sidebar__toggle-tip">
          <IconButton
            className="lms-sidebar__toggle"
            label={toggleLabel}
            title={undefined}
            aria-expanded={!collapsed}
            aria-controls="app-sidebar"
            icon={<ChevronLeft />}
            onClick={onToggleCollapsed}
          />
        </span>
      )}
      <nav className="lms-sidebar__nav" aria-label="Main" onClick={onNavigate}>
        <ul className="lms-sidebar__list">
          {NAV.map((item) => (
            <li key={item.to}>
              <Tooltip text={item.label} placement="end" className="lms-sidebar__tip">
                <NavItem
                  {...item}
                  active={activeItem ? activeItem === item.label : fromRoute(item.to)}
                  onClick={(e) => { if (guard?.(item.to) === false) e.preventDefault(); }}
                />
              </Tooltip>
            </li>
          ))}
        </ul>
      </nav>
      <div className="lms-sidebar__user">
        <Tooltip text="Open profile" placement="end" className="lms-sidebar__tip lms-sidebar__tip--user">
          <button type="button" className="lms-sidebar__avatar" aria-label="Open profile" onClick={openProfile}>
            <Avatar name={userName} src={userName === profile.name ? ownPhoto : photoFor(userName)} />
          </button>
        </Tooltip>
        <div className="lms-sidebar__user-text">
          <span className="lms-sidebar__user-name">{userName}</span>
          <span className="lms-sidebar__user-role">{userRole}</span>
        </div>
        {/* Figma User › "Open profile" (icon/arrow-right-01). Settings live in the profile. */}
        <button type="button" className="lms-sidebar__settings" aria-label="Open profile" tabIndex={collapsed ? -1 : undefined} onClick={openProfile}>
          <ChevronRight aria-hidden />
        </button>
      </div>
    </aside>
  );
}
