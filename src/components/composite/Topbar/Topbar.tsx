import { useState } from 'react';
import { Bell, Search } from '../../icons';
import { useNavigate } from 'react-router-dom';
import { Avatar, IconButton, Input } from '../../core';
import './Topbar.css';

/**
 * Topbar (Composite · Figma 248:1857). Show search=true, heading=false on every screen: the page title
 * lives in the Page header (breadcrumb). Search sits on the right (Leading primaryAxisAlignItems=MAX).
 * Page actions never go here.
 */
export interface TopbarProps {
  showSearch?: boolean;
}

export function Topbar({ showSearch = true }: TopbarProps) {
  const [q, setQ] = useState('');
  const navigate = useNavigate();
  return (
    <header className="lms-topbar">
      <div className="lms-topbar__leading">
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
      </div>
      <IconButton label="Notifications" icon={<Bell />} />
      <Avatar name="Sanaz Kiani" size="lg" />
    </header>
  );
}
