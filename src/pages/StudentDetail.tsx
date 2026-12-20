import { Mail } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { AppShell } from '../components/composite';
import { Avatar, photoFor, Button, Card, ProgressBar } from '../components/core';
import { STUDENTS, enrollmentsOf } from '../data/mock';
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
  const courses = enrollmentsOf(s);
  const average = Math.round(courses.reduce((n, c) => n + c.progress, 0) / courses.length);
  const completed = courses.filter((c) => c.progress >= 100).length;
  return (
    <AppShell
      title={s.name}
      subtitle={`Student since ${s.joined}`}
      back="/students"
      breadcrumb={[{ label: 'Home', to: '/' }, { label: 'Students', to: '/students' }, { label: s.name }]}
      actions={<Button leadingIcon={<Mail />} onClick={() => navigate(`/messages?to=${s.id}`)}>Send message</Button>}
    >
      <DemoRegion id="student.content" skeletonKind="student" group="Student" label="Student profile" states={['loading', 'error']} errorTitle="We couldn’t load this student">
      <div className="split split--stretch">
        <div className="stack stack--fill">
          <Card title={`Courses (${courses.length})`} description={`${s.name} is enrolled in ${courses.length} ${courses.length === 1 ? 'course' : 'courses'}`}>
            <ul className="share">
              {courses.map((c) => (
                <li key={c.course}>
                  <span className="share__top"><span className="share__title"><span className="share__name">{c.course}</span><StatusBadge status={c.status} /></span><span className="share__value">{Math.round(c.progress)}%</span></span>
                  <ProgressBar value={c.progress} label={`${c.course} progress`} showValue={false} />
                </li>
              ))}
            </ul>
          </Card>
          <Card title="Recent activity">
            <ol className="timeline">
              <li><span className="timeline__dot" aria-hidden /><span>Watched “Layout, grids &amp; spacing”<span className="timeline__time">{s.lastActive}</span></span></li>
              <li><span className="timeline__dot" aria-hidden /><span>Completed the quiz for session 2<span className="timeline__time">Last week</span></span></li>
              <li><span className="timeline__dot" aria-hidden /><span>Submitted the assignment for session 3<span className="timeline__time">2 days earlier</span></span></li>
              <li><span className="timeline__dot" aria-hidden /><span>Joined the cohort chat<span className="timeline__time">{s.joined}</span></span></li>
              <li><span className="timeline__dot" aria-hidden /><span>Enrolled in {s.course}<span className="timeline__time">{s.joined}</span></span></li>
            </ol>
          </Card>
        </div>
        <div className="stack stack--fill">
        <Card>
          <div className="profile">
            <Avatar name={s.name} src={photoFor(s.name)} />
            <span className="profile__name">{s.name}</span>
            <span className="profile__email">{s.email}</span>
            <dl className="facts">
              <div><dt>Country</dt><dd>{s.country}</dd></div>
              <div><dt>Joined</dt><dd>{s.joined}</dd></div>
              <div><dt>Last active</dt><dd>{s.lastActive}</dd></div>
              <div><dt>Courses</dt><dd>{courses.length}</dd></div>
            </dl>
          </div>
        </Card>
        <Card title="Overall progress" description="Across all enrolled courses">
          <div className="summary">
            <span className="summary__value">{average}%</span>
            <ProgressBar value={average} label="Average progress" />
            <dl className="facts">
              <div><dt>Completed</dt><dd>{completed}</dd></div>
              <div><dt>In progress</dt><dd>{courses.length - completed}</dd></div>
            </dl>
          </div>
        </Card>
        </div>
      </div>
      </DemoRegion>
    </AppShell>
  );
}
