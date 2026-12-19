import { useEffect, useMemo, useState } from 'react';
import { Users as UsersIcon, X } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Users, CheckCircle2, Clock, GraduationCap } from '../components/icons';
import { AppShell } from '../components/composite';
import { Avatar, photoFor, Badge, Button, Chip, EmptyState, Input } from '../components/core';
import { STUDENTS, enrollmentsOf, type Student, type StudentStatus } from '../data/mock';
import { useDemoControl } from '../data/demo';
import { Stat } from './Dashboard';
import './pages.css';
import './pages-extra.css';
import { FilterPanel } from '../features/students/FilterPanel';
import { DemoRegion } from '../features/demo/DemoRegion';

/**
 * Students (not in Figma yet; built from the design system: Page header, Stat card, Input,
 * Table header/row tokens, Avatar, Badge, Menu, Dialog. No Progress column (Figma 1795:18674)). Row → student profile.
 */
const STATUS: Record<StudentStatus, { badge: 'info' | 'published' | 'neutral'; label: string }> = {
  active: { badge: 'info', label: 'Active' },
  completed: { badge: 'published', label: 'Completed' },
  inactive: { badge: 'neutral', label: 'Inactive' },
};
/** The students listed in Figma 1795:18674 (7 rows, no row menu); the tab counters are counted from these rows. */
const FIGMA_ROWS = ['kimiya-kalhor', 'sheida-bakhshi', 'ali-parsa', 'neda-maleki', 'reza-karimi', 'mina-ahmadi', 'omid-rahimi'];
const COURSES = [...new Set(STUDENTS.flatMap((s) => enrollmentsOf(s).map((e) => e.course)))].sort();
const LISTED = FIGMA_ROWS.map((id) => STUDENTS.find((s) => s.id === id)!);

const COURSE_OPTIONS = [{ value: '', label: 'All courses' }, ...COURSES.map((c) => ({ value: c, label: c }))];
const ACTIVE_OPTIONS = [
  { value: '', label: 'Any time' },
  { value: 'today', label: 'Today' },
  { value: 'week', label: 'This week' },
  { value: 'month', label: 'Last 30 days' },
  { value: 'inactive', label: 'Inactive 30+ days' },
];
const PROGRESS_OPTIONS = [
  { value: '', label: 'Any progress' },
  { value: 'new', label: 'Not started' },
  { value: 'going', label: 'In progress' },
  { value: 'done', label: 'Completed' },
];
type SortKey = 'name' | 'courses' | 'joined' | 'active';
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** "Sep 12" -> 912, so join dates order within the sample year */
const joinedKey = (s: Student) => { const [m, d] = s.joined.split(' '); return MONTHS.indexOf(m) * 100 + Number(d); };
const matchesActive = (s: Student, v: string) =>
  !v || (v === 'today' ? s.daysAgo === 0 : v === 'week' ? s.daysAgo <= 7 : v === 'month' ? s.daysAgo <= 30 : s.daysAgo > 30);
/** With a course picked the progress applies to that course, otherwise to any of the student's courses. */
const matchesProgress = (s: Student, course: string, v: string) => {
  if (!v) return true;
  return enrollmentsOf(s).filter((e) => !course || e.course === course).some((e) => (v === 'new' ? e.progress === 0 : v === 'done' ? e.progress === 100 : e.progress > 0 && e.progress < 100));
};

export function StatusBadge({ status }: { status: StudentStatus }) {
  return <Badge status={STATUS[status].badge}>{STATUS[status].label}</Badge>;
}

export default function Students() {
  const navigate = useNavigate();
  const students = LISTED;
  const [q, setQ] = useState('');
  const [course, setCourse] = useState('');
  const [active, setActive] = useState('');
  const [progress, setProgress] = useState('');
  const [sort, setSort] = useState<{ key: SortKey; dir: 'asc' | 'desc' } | null>(null);
  const filtered = !!(q || course || active || progress);
  const clear = () => { setQ(''); setCourse(''); setActive(''); setProgress(''); };
  const labelOf = (opts: { value: string; label: string }[], v: string) => opts.find((o) => o.value === v)?.label ?? v;
  const chips = [
    course && { id: 'course', text: `Course: ${course}`, remove: () => setCourse('') },
    active && { id: 'active', text: `Last active: ${labelOf(ACTIVE_OPTIONS, active)}`, remove: () => setActive('') },
    progress && { id: 'progress', text: `Progress: ${labelOf(PROGRESS_OPTIONS, progress)}`, remove: () => setProgress('') },
  ].filter(Boolean) as { id: string; text: string; remove: () => void }[];
  // Demo panel: show the filter states without clicking through them
  const demoFilters = useDemoControl({
    id: 'students.filters', group: 'Students', label: 'Filters', target: '.students-page .filters',
    options: [
      { value: 'none', label: 'No filters' },
      { value: 'course', label: 'Course: Design Systems 101' },
      { value: 'stale', label: 'Last active: Inactive 30+ days' },
      { value: 'multi', label: 'Three filters as chips' },
      { value: 'panel', label: 'Filter panel open (Course on)' },
      { value: 'empty', label: 'All filters (no results)' },
    ],
  });
  useEffect(() => {
    clear();
    if (demoFilters === 'course' || demoFilters === 'panel') setCourse('Design Systems 101');
    if (demoFilters === 'multi') { setCourse('Design Systems 101'); setActive('month'); setProgress('going'); }
    if (demoFilters === 'stale') setActive('inactive');
    if (demoFilters === 'empty') { setCourse('Motion Basics'); setActive('today'); setProgress('done'); }
  }, [demoFilters]);

  const toggleSort = (key: SortKey) => setSort((cur) => (cur?.key !== key ? { key, dir: 'asc' } : cur.dir === 'asc' ? { key, dir: 'desc' } : null));
  const list = useMemo(() => {
    const out = students.filter((s) =>
      (!q || `${s.name} ${s.email}`.toLowerCase().includes(q.trim().toLowerCase()))
      && (!course || enrollmentsOf(s).some((e) => e.course === course))
      && matchesActive(s, active) && matchesProgress(s, course, progress));
    if (!sort) return out;
    const f = sort.dir === 'asc' ? 1 : -1;
    const cmp: Record<SortKey, (a: Student, b: Student) => number> = {
      name: (a, b) => a.name.localeCompare(b.name),
      courses: (a, b) => enrollmentsOf(a).length - enrollmentsOf(b).length,
      joined: (a, b) => joinedKey(b) - joinedKey(a), // ascending = newest first
      active: (a, b) => a.daysAgo - b.daysAgo, // ascending = most recent first
    };
    return [...out].sort((a, b) => f * cmp[sort.key](a, b) || a.name.localeCompare(b.name));
  }, [students, q, course, active, progress, sort]);
  const sortHead = (key: SortKey, label: string, optional = false) => {
    const on = sort?.key === key;
    return (
      <th scope="col" className={optional ? 'data-table__optional' : undefined} aria-sort={on ? (sort!.dir === 'asc' ? 'ascending' : 'descending') : 'none'}>
        <button type="button" className={`th-sort${on ? ' th-sort--on' : ''}`} onClick={() => toggleSort(key)}>
          {label}
        </button>
      </th>
    );
  };

  return (
    <AppShell
      title="Students"
    >
      <section className="stats-grid students-stats" aria-label="Students overview">
        <Stat title="Total students" icon={<Users />} value="1,248" trend="+86" caption="vs. last 30 days" />
        <Stat title="Active this week" icon={<UsersIcon />} value="486" trend="+32" caption="vs. last week" />
        <Stat title="Completed a course" icon={<CheckCircle2 />} value="898" trend="+41" caption="vs. last 30 days" />
        <Stat title="Avg. watch time" icon={<Clock />} value="3h 12m" trend="+8%" caption="per student" />
      </section>

      <DemoRegion id="students.list" skeletonKind="students" group="Students" label="Students list" emptyIllustration="first" emptyTitle="No students yet" emptyDescription="Students show up here when someone enrolls in one of your published courses." emptyAction={{ label: 'View courses', to: '/courses' }} errorTitle="We couldn’t load your students">
      <div className="students-page">
        <div className="stack">
          <div className="filters">
            <div className="filters__group">
              <Input className="filters__field filters__search" label="Search students" hideLabel type="search" value={q} onChange={setQ} placeholder="Search students" leadingIcon={<Search />} />
              <FilterPanel demoOpen={demoFilters === 'panel'} fields={[
                { id: 'course', label: 'Course', value: course, options: COURSE_OPTIONS, onChange: setCourse },
                { id: 'active', label: 'Last active', value: active, options: ACTIVE_OPTIONS, onChange: setActive },
                { id: 'progress', label: 'Progress', value: progress, options: PROGRESS_OPTIONS, onChange: setProgress },
              ]} />
              {chips.map((c) => <Chip key={c.id} onRemove={c.remove} removeLabel={`Remove filter ${c.text}`}>{c.text}</Chip>)}
              {filtered && <Button appearance="ghost" intent="neutral" leadingIcon={<X />} onClick={clear} className="filters__clear">Clear all</Button>}
            </div>
            <p className="visually-hidden" role="status">{list.length} {list.length === 1 ? 'student' : 'students'} shown</p>
          </div>

          <div id="students-panel">
            {list.length === 0 ? (
              <EmptyState
                illustration="empty" icon={<Search />}
                title="No students match"
                description="Try changing or clearing the filters."
              />
            ) : (
              <div className="data-table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      {sortHead('name', 'Student')}
                      {sortHead('courses', 'Courses')}
                      {sortHead('joined', 'Joined', true)}
                      {sortHead('active', 'Last active', true)}
                    </tr>
                  </thead>
                  <tbody key={`${q}|${course}|${active}|${progress}|${sort?.key}${sort?.dir}`} className="data-table__body--fade">
                    {list.map((s) => (
                      <tr key={s.id} className="data-table__row--link" onClick={(e) => { if (!(e.target as HTMLElement).closest('button, a')) navigate(`/students/${s.id}`); }}>
                        <td>
                          <span className="person">
                            <Avatar name={s.name} size="sm" src={photoFor(s.name)} />
                            <span className="person__text">
                              <Link className="person__name" to={`/students/${s.id}`}>{s.name}</Link>
                            </span>
                          </span>
                        </td>
                        <td><span className="students-courses"><GraduationCap />{enrollmentsOf(s).length} {enrollmentsOf(s).length === 1 ? 'Course' : 'Courses'}</span></td>
                        <td className="data-table__muted data-table__optional">{s.joined}</td>
                        <td className="data-table__muted data-table__optional">{s.lastActive}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
      </DemoRegion>
    </AppShell>
  );
}
