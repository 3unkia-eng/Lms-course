import { useMemo, useState } from 'react';
import { Download, Mail, MoreVertical, UserMinus, UserRound, Users as UsersIcon } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Users, CheckCircle2, Clock } from '../components/icons';
import { AppShell } from '../components/composite';
import { Avatar, Badge, Button, Card, Dialog, EmptyState, IconButton, Input, Menu, ProgressBar, Tabs } from '../components/core';
import { useToast } from '../app/toast';
import { STUDENTS, type Student, type StudentStatus } from '../data/mock';
import { Stat } from './Dashboard';
import './pages.css';
import './pages-extra.css';

/**
 * Students (not in Figma yet; built from the design system: Page header, Stat card, Tabs, Input,
 * Table header/row tokens, Avatar, Progress bar, Badge, Menu, Dialog). Row → student profile.
 */
type Filter = 'all' | StudentStatus;
const STATUS: Record<StudentStatus, { badge: 'info' | 'published' | 'neutral'; label: string }> = {
  active: { badge: 'info', label: 'Active' },
  completed: { badge: 'published', label: 'Completed' },
  inactive: { badge: 'neutral', label: 'Inactive' },
};
const COURSES = Array.from(new Set(STUDENTS.map((s) => s.course)));

export function StatusBadge({ status }: { status: StudentStatus }) {
  return <Badge status={STATUS[status].badge}>{STATUS[status].label}</Badge>;
}

export default function Students() {
  const navigate = useNavigate();
  const toast = useToast();
  const [students, setStudents] = useState(STUDENTS);
  const [filter, setFilter] = useState<Filter>('all');
  const [q, setQ] = useState('');
  const [course, setCourse] = useState('');
  const [removing, setRemoving] = useState<Student | null>(null);

  const count = (f: Filter) => students.filter((s) => f === 'all' || s.status === f).length;
  const list = useMemo(
    () => students.filter((s) =>
      (filter === 'all' || s.status === filter)
      && (!course || s.course === course)
      && (!q || `${s.name} ${s.email}`.toLowerCase().includes(q.toLowerCase()))),
    [students, filter, course, q],
  );

  return (
    <AppShell
      title="Students"
      subtitle="Everyone enrolled in your courses."
      actions={<Button appearance="outlined" intent="neutral" leadingIcon={<Download />} onClick={() => toast.show({ tone: 'success', message: `Exported ${list.length} students as CSV.` })}>Export CSV</Button>}
    >
      <section className="stats-grid" aria-label="Students overview">
        <Stat title="Total students" icon={<Users />} value="1,248" trend="+86" caption="vs. last 30 days" />
        <Stat title="Active this week" icon={<UsersIcon />} value="486" trend="+32" caption="vs. last week" />
        <Stat title="Completed a course" icon={<CheckCircle2 />} value="898" trend="+41" caption="vs. last 30 days" />
        <Stat title="Avg. watch time" icon={<Clock />} value="3h 12m" trend="+8%" caption="per student" />
      </section>

      <Card>
        <div className="stack">
          <div className="filters">
            <Tabs<Filter>
              label="Filter students by status"
              value={filter}
              onChange={setFilter}
              panelId="students-panel"
              items={[
                { value: 'all', label: 'All', count: count('all') },
                { value: 'active', label: 'Active', count: count('active') },
                { value: 'completed', label: 'Completed', count: count('completed') },
                { value: 'inactive', label: 'Inactive', count: count('inactive') },
              ]}
            />
            <Input className="filters__field" label="Search students" hideLabel type="search" value={q} onChange={setQ} placeholder="Search by name or email" leadingIcon={<Search />} />
            <Input className="filters__field" label="Course" hideLabel value={course} onChange={setCourse} options={[{ value: '', label: 'All courses' }, ...COURSES.map((c) => ({ value: c, label: c }))]} />
          </div>

          <div id="students-panel" role="tabpanel" aria-labelledby={`tab-${filter}`}>
            {list.length === 0 ? (
              <EmptyState
                icon={<Search />}
                title="No students match"
                description="Try another name, course or status."
                action={<Button appearance="outlined" intent="neutral" onClick={() => { setQ(''); setCourse(''); setFilter('all'); }}>Clear filters</Button>}
              />
            ) : (
              <div className="data-table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th scope="col">Student</th>
                      <th scope="col" className="data-table__optional">Course</th>
                      <th scope="col" className="data-table__optional">Progress</th>
                      <th scope="col" className="data-table__optional">Last active</th>
                      <th scope="col">Status</th>
                      <th scope="col"><span className="visually-hidden">Actions</span></th>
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
                              <span className="person__meta">{s.email}</span>
                            </span>
                          </span>
                        </td>
                        <td className="data-table__optional">{s.course}</td>
                        <td className="data-table__optional"><ProgressBar value={s.progress} label={`${s.name} progress`} /></td>
                        <td className="data-table__muted data-table__optional">{s.lastActive}</td>
                        <td><StatusBadge status={s.status} /></td>
                        <td className="data-table__num">
                          <Menu
                            label={`Actions for ${s.name}`}
                            items={[
                              { label: 'View profile', icon: <UserRound />, onSelect: () => navigate(`/students/${s.id}`) },
                              { label: 'Send message', icon: <Mail />, onSelect: () => navigate(`/messages?to=${s.id}`) },
                              { label: 'Remove from course', icon: <UserMinus />, danger: true, dividerBefore: true, onSelect: () => setRemoving(s) },
                            ]}
                            trigger={(p) => <IconButton {...p} appearance="ghost" label={`Actions for ${s.name}`} icon={<MoreVertical />} />}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </Card>

      <Dialog
        open={!!removing}
        title={`Remove ${removing?.name ?? ''}?`}
        onClose={() => setRemoving(null)}
        actions={
          <>
            <Button fullWidth intent="danger" onClick={() => {
              setStudents((l) => l.filter((x) => x.id !== removing!.id));
              toast.show({ tone: 'success', message: `${removing!.name} was removed from ${removing!.course}.` });
              setRemoving(null);
            }}>Remove</Button>
            <Button fullWidth appearance="outlined" intent="neutral" onClick={() => setRemoving(null)}>Cancel</Button>
          </>
        }
      >
        They lose access to {removing?.course}. Their progress is kept for 30 days in case you add them back.
      </Dialog>
    </AppShell>
  );
}
