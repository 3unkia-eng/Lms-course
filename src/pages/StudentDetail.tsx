import { Mail } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { AppShell } from '../components/composite';
import { Avatar, Button, Card, ProgressBar } from '../components/core';
import { STUDENTS } from '../data/mock';
import { StatusBadge } from './Students';
import './pages.css';
import './pages-extra.css';
import { NotFound } from './NotFound';
import { DemoRegion } from '../features/demo/DemoRegion';

/** Student profile: enrolled course progress, recent activity, and a profile card with Send message. */
export default function StudentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const s = STUDENTS.find((x) => x.id === id);
  if (!s) return <NotFound title="We can’t find this student" description="They may have been removed from your courses, or the link is wrong." backTo="/students" backLabel="Back to students" breadcrumb={[{ label: 'Home', to: '/' }, { label: 'Students', to: '/students' }, { label: 'Not found' }]} />;
  const second = STUDENTS.find((x) => x.id !== s.id && x.course !== s.course);
  const courses = [
    { course: s.course, progress: s.progress },
    ...(second && s.progress > 50 ? [{ course: second.course, progress: Math.max(8, 100 - s.progress) }] : []),
  ];
  return (
    <AppShell
      title={s.name}
      subtitle={`Student since ${s.joined}`}
      back="/students"
      breadcrumb={[{ label: 'Home', to: '/' }, { label: 'Students', to: '/students' }, { label: s.name }]}
      actions={<Button leadingIcon={<Mail />} onClick={() => navigate(`/messages?to=${s.id}`)}>Send message</Button>}
    >
      <DemoRegion id="student.content" skeletonKind="student" group="Student" label="Student profile" states={['loading', 'error']} errorTitle="We couldn’t load this student">
      <div className="split">
        <div className="stack">
          <Card title="Enrolled courses" description={`${courses.length} ${courses.length === 1 ? 'course' : 'courses'}`}>
            <ul className="share">
              {courses.map((c) => (
                <li key={c.course}>
                  <span className="share__top"><span className="share__name">{c.course}</span><span className="share__value">{c.progress === 100 ? 'Completed' : 'In progress'}</span></span>
                  <ProgressBar value={c.progress} label={`${c.course} progress`} />
                </li>
              ))}
            </ul>
          </Card>
          <Card title="Recent activity">
            <ol className="timeline">
              <li><span className="timeline__dot" aria-hidden /><span>Watched “Layout, grids &amp; spacing”<span className="timeline__time">{s.lastActive}</span></span></li>
              <li><span className="timeline__dot" aria-hidden /><span>Submitted the assignment for session 3<span className="timeline__time">2 days earlier</span></span></li>
              <li><span className="timeline__dot" aria-hidden /><span>Enrolled in {s.course}<span className="timeline__time">{s.joined}</span></span></li>
            </ol>
          </Card>
        </div>
        <Card>
          <div className="profile">
            <Avatar name={s.name} />
            <span className="profile__name">{s.name}</span>
            <span className="profile__email">{s.email}</span>
            <StatusBadge status={s.status} />
            <dl className="facts">
              <div><dt>Country</dt><dd>{s.country}</dd></div>
              <div><dt>Joined</dt><dd>{s.joined}</dd></div>
              <div><dt>Last active</dt><dd>{s.lastActive}</dd></div>
              <div><dt>Overall progress</dt><dd>{s.progress}%</dd></div>
            </dl>
          </div>
        </Card>
      </div>
      </DemoRegion>
    </AppShell>
  );
}
