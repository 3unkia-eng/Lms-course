import { useState, type ReactNode } from 'react';
import { Home } from 'lucide-react';
import { Bell, ChevronRight, Search } from '../../icons';
import { Link, useNavigate } from 'react-router-dom';
import { Avatar, IconButton, Input } from '../../core';
import './Topbar.css';

/**
 * Topbar (Composite · Figma 248:1857). Title is the page <h1>.
 * `Show search` Boolean → `showSearch`. Page actions never go here.
 */
export interface TopbarProps {
  title: string;
  subtitle?: ReactNode;
  showSearch?: boolean;
  /** Small status after the subtitle, e.g. the autosave indicator */
  status?: ReactNode;
  /** Breadcrumb above the title (Figma Page header › Show breadcrumb). Last item is the current page. */
  breadcrumb?: { label: string; to?: string }[];
}

export function Topbar({ title, subtitle, showSearch = true, status, breadcrumb }: TopbarProps) {
  const [q, setQ] = useState('');
  const navigate = useNavigate();
  return (
    <header className="lms-topbar">
      <div className="lms-topbar__heading">
        {breadcrumb && breadcrumb.length > 0 && (
          <nav aria-label="Breadcrumb" className="lms-breadcrumb">
            <ol>
              {breadcrumb.map((b, i) => {
                const last = i === breadcrumb.length - 1;
                return (
                  <li key={i}>
                    {i > 0 && <ChevronRight aria-hidden className="lms-breadcrumb__sep" />}
                    {!last && b.to ? (
                      <Link to={b.to} className="lms-breadcrumb__link">
                        {i === 0 && <Home aria-hidden className="lms-breadcrumb__home" />}
                        {b.label}
                      </Link>
                    ) : (
                      <span className="lms-breadcrumb__current" aria-current={last ? 'page' : undefined}>{b.label}</span>
                    )}
                  </li>
                );
              })}
            </ol>
          </nav>
        )}
        <h1 className="lms-topbar__title" title={title}>{title}</h1>
        {(subtitle || status) && (
          <p className="lms-topbar__subtitle">
            {subtitle}
            {status}
          </p>
        )}
      </div>
      {showSearch && (
        <form
          role="search"
          className="lms-topbar__search"
          onSubmit={(e) => {
            e.preventDefault();
            navigate(`/courses?q=${encodeURIComponent(q)}`);
          }}
        >
          <Input label="Search courses" hideLabel type="search" value={q} onChange={setQ} placeholder="Search courses…" leadingIcon={<Search />} />
        </form>
      )}
      <IconButton label="Notifications" icon={<Bell />} />
      <Avatar name="Sanaz Kiani" />
    </header>
  );
}
