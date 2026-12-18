import { useMemo, useState } from 'react';
import { Users as UsersIcon } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Users, CheckCircle2, Clock, GraduationCap } from '../components/icons';
import { AppShell } from '../components/composite';
import { Avatar, Badge, Button, EmptyState, Input } from '../components/core';
import { STUDENTS, enrollmentsOf, type StudentStatus } from '../data/mock';
import { Stat } from './Dashboard';
import './pages.css';
import './pages-extra.css';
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
const LISTED = FIGMA_ROWS.map((id) => STUDENTS.find((s) => s.id === id)!);
const COURSES = Array.from(new Set(LISTED.flatMap((s) => enrollmentsOf(s).map((e) => e.course))));

export function StatusBadge({ status }: { status: StudentStatus }) {
  return <Badge status={STATUS[status].badge}>{STATUS[status].label}</Badge>;
}

export default function Students() {
  const navigate = useNavigate();
  const students = LISTED;
  const [q, setQ] = useState('');
  const [course, setCourse] = useState('');

  const list = useMemo(
    () => students.filter((s) =>
      (!course || enrollmentsOf(s).some((e) => e.course === course))
      && (!q || `${s.name} ${s.email}`.toLowerCase().includes(q.toLowerCase()))),
    [students, course, q],
  );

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
            {/* Figma: search and course filter sit together on the right, 12px apart */}
            <div className="filters__group">
              <Input className="filters__field" label="Search students" hideLabel type="search" value={q} onChange={setQ} placeholder="Search by name" leadingIcon={<Search />} />
              <Input className="filters__field" label="Course" hideLabel value={course} onChange={setCourse} options={[{ value: '', label: 'All courses' }, ...COURSES.map((c) => ({ value: c, label: c }))]} />
            </div>
          </div>

          <div id="students-panel">
            {list.length === 0 ? (
              <EmptyState
                illustration="empty" icon={<Search />}
                title="No students match"
                description="Try another name or course."
                action={<Button appearance="outlined" intent="neutral" onClick={() => { setQ(''); setCourse(''); }}>Clear filters</Button>}
              />
            ) : (
              <div className="data-table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th scope="col">Student</th>
                      <th scope="col">Courses</th>
                      <th scope="col" className="data-table__optional">Last active</th>
                    </tr>
                  </thead>
                  <tbody>
                    {list.map((s) => (
                      <tr key={s.id} className="data-table__row--link" onClick={(e) => { if (!(e.target as HTMLElement).closest('button, a')) navigate(`/students/${s.id}`); }}>
                        <td>
                          <span className="person">
                            <Avatar name={s.name} size="sm" />
                            <span className="person__text">
                              <Link className="person__name" to={`/students/${s.id}`}>{s.name}</Link>
                            </span>
                          </span>
                        </td>
                        <td><span className="students-courses"><GraduationCap />{enrollmentsOf(s).length} {enrollmentsOf(s).length === 1 ? 'Course' : 'Courses'}</span></td>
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
