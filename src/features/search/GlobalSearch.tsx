import { forwardRef, useEffect, useId, useImperativeHandle, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, PlayCircle, SearchX } from 'lucide-react';
import { Search } from '../../components/icons';
import { Avatar, Input, photoFor } from '../../components/core';
import { STUDENTS } from '../../data/mock';
import { useDemoControl } from '../../data/demo';
import { useStore } from '../../data/store';
import { courseLink } from '../../pages/Dashboard';
import { usePresence } from '../../lib/usePresence';
import { cx } from '../../lib/cx';
import './GlobalSearch.css';

/**
 * Global search (Topbar). One field that looks through Courses, Students and Sessions and shows the
 * matches in three groups (max 4 each). Arrow keys move, Enter opens, Esc closes. The Students table
 * has its own "Search students" field that only filters that table.
 */
interface Hit { key: string; group: 'Courses' | 'Students' | 'Sessions'; title: string; detail: string; to: string; icon?: 'course' | 'session'; student?: string }
const GROUPS: Hit['group'][] = ['Courses', 'Students', 'Sessions'];
const PER_GROUP = 4;

export const GlobalSearch = forwardRef<HTMLInputElement, { className?: string; onDone?: () => void }>(function GlobalSearch({ className, onDone }, ref) {
  const { courses } = useStore();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement & HTMLTextAreaElement & HTMLSelectElement>(null);
  useImperativeHandle(ref, () => input.current as HTMLInputElement);
  const listId = useId();
  const term = q.trim().toLowerCase();
  const show = open && term.length > 0;
  const { mounted, state } = usePresence(show);

  const hits = useMemo<Hit[]>(() => {
    if (!term) return [];
    const named = courses.filter((c) => c.title.trim());
    const out: Hit[] = [];
    named.filter((c) => c.title.toLowerCase().includes(term)).slice(0, PER_GROUP)
      .forEach((c) => out.push({ key: `c-${c.id}`, group: 'Courses', title: c.title, detail: c.status === 'published' ? `${c.students} students` : 'Draft', to: courseLink(c), icon: 'course' }));
    STUDENTS.filter((s) => `${s.name} ${s.email}`.toLowerCase().includes(term)).slice(0, PER_GROUP)
      .forEach((s) => out.push({ key: `s-${s.id}`, group: 'Students', title: s.name, detail: s.email, to: `/students/${s.id}`, student: s.name }));
    named.flatMap((c) => c.sessions.filter((s) => s.title.toLowerCase().includes(term)).map((s) => ({ c, s }))).slice(0, PER_GROUP)
      .forEach(({ c, s }) => out.push({ key: `x-${s.id}`, group: 'Sessions', title: s.title, detail: c.title, to: courseLink(c), icon: 'session' }));
    return out;
  }, [term, courses]);

  // Demo panel: open the results (or the no-results message) without typing
  const demo = useDemoControl({
    id: 'search.results', group: 'Global search', label: 'Results', target: '.lms-topbar__search',
    options: [{ value: 'normal', label: 'Closed' }, { value: 'results', label: 'Results in 3 groups' }, { value: 'none', label: 'No results' }],
  });
  useEffect(() => {
    if (demo === 'normal') return;
    setQ(demo === 'results' ? 'de' : 'zzz');
    setOpen(true);
  }, [demo]);
  useEffect(() => setActive(0), [term]);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  const go = (h: Hit) => { setOpen(false); setQ(''); onDone?.(); navigate(h.to); };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') { if (open) { e.preventDefault(); setOpen(false); } return; }
    if (!hits.length) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setActive((i) => (i + 1) % hits.length); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((i) => (i - 1 + hits.length) % hits.length); }
    else if (e.key === 'Enter' && show) { e.preventDefault(); go(hits[active]); }
  };
  const activeId = show && hits[active] ? `${listId}-${hits[active].key}` : undefined;

  return (
    <div className={cx('lms-gsearch', className)} ref={root} onKeyDown={onKeyDown}>
      <Input label="Search" hideLabel type="search" value={q} onChange={(v) => { setQ(v); setOpen(true); }} placeholder="Search…" leadingIcon={<Search />} ref={input} />
      {mounted && (
        <div className="lms-gsearch__panel" data-state={state} id={listId} role="listbox" aria-label="Search results" aria-activedescendant={activeId}>
          {hits.length === 0 ? (
            <p className="lms-gsearch__empty"><SearchX />No results for “{q.trim()}”</p>
          ) : GROUPS.map((g) => {
            const rows = hits.filter((h) => h.group === g);
            if (!rows.length) return null;
            return (
              <div className="lms-gsearch__group" role="group" aria-label={g} key={g}>
                <p className="lms-gsearch__heading">{g}</p>
                {rows.map((h) => (
                  <div
                    key={h.key}
                    id={`${listId}-${h.key}`}
                    role="option"
                    aria-selected={hits[active]?.key === h.key}
                    className={cx('lms-gsearch__item', hits[active]?.key === h.key && 'lms-gsearch__item--active')}
                    onMouseEnter={() => setActive(hits.indexOf(h))}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => go(h)}
                  >
                    <span className="lms-gsearch__lead" aria-hidden>
                      {h.student ? <Avatar name={h.student} size="sm" src={photoFor(h.student)} /> : h.icon === 'session' ? <PlayCircle /> : <GraduationCap />}
                    </span>
                    <span className="lms-gsearch__text"><span className="lms-gsearch__title">{h.title}</span><span className="lms-gsearch__detail">{h.detail}</span></span>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
});
