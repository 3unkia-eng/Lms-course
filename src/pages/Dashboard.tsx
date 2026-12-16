import type { ReactNode } from 'react';
import { Banknote, BookOpen, GraduationCap, PlayCircle, Plus, Users } from '../components/icons';
import { Link, useNavigate } from 'react-router-dom';
import { ActionBar, AppShell } from '../components/composite';
import { Button, Card, EmptyState } from '../components/core';
import { DemoRegion } from '../features/demo/DemoRegion';
import { useStore } from '../data/store';
import type { Course } from '../data/types';
import { CompletionGauge } from '../features/dashboard/CompletionGauge';
import { EnrollmentLine } from '../features/dashboard/EnrollmentLine';
import { TopCourses } from '../features/dashboard/TopCourses';
import { UpcomingSessions } from '../features/dashboard/UpcomingSessions';
import './pages.css';
import './pages-extra.css';

/**
 * 01 · Dashboard (Figma "Dashboard v2 · Upcoming sessions" 1010:12748 on page 🟣 dashboard 239:1782)
 * + State · Dashboard · New instructor (263:4114).
 * Page header (Home > Dashboard, New course), 4 Stat cards, then Overview: main column (Enrollment
 * activity line chart, Recent activity table) and side column 360 (Course completion gauge, Upcoming sessions).
 * Figures are the Figma sample numbers. Courses live only on the Courses page.
 */
export function courseLink(c: Course) {
  return c.status === 'draft' ? `/courses/${c.id}/${c.lastStep}` : `/courses/${c.id}`;
}

export function useStartCourse() {
  const { createCourse } = useStore();
  const navigate = useNavigate();
  return () => {
    const c = createCourse();
    navigate(`/courses/${c.id}/basic`);
  };
}

/** Stat card (Figma Stat card): Label + Icon box on top, Value 3xl, Trend (+n delta, caption tertiary). With `to` the whole card is a link. */
export function Stat({ title, value, icon, trend, caption, to }: { title: string; value: string; icon: ReactNode; trend?: string; caption: string; to?: string }) {
  const body = (
    <>
      <div className="stat__top">
        <h3 className="stat__label">{title}</h3>
        <span className="stat__icon" aria-hidden>{icon}</span>
      </div>
      <span className="stat__value">{value}</span>
      <span className="stat__trend">
        {trend && <strong className="stat__trend-value">{trend}</strong>}
        <span className="stat__trend-caption">{caption}</span>
      </span>
    </>
  );
  return to ? (
    <Link to={to} className="stat" aria-label={`${title}: ${value}`}>{body}</Link>
  ) : (
    <section className="stat" aria-label={title}>{body}</section>
  );
}

export default function Dashboard() {
  const { courses } = useStore();
  const start = useStartCourse();
  const live = courses.filter((c) => c.status !== 'archived');
  const isNew = live.length === 0;
  const published = live.filter((c) => c.status === 'published').length;
  const sessions = live.reduce((n, c) => n + c.sessions.length, 0);

  const createButton = (full = false) => (
    <Button leadingIcon={<Plus />} onClick={start} fullWidth={full}>{isNew ? 'Create course' : 'New course'}</Button>
  );

  /** Stats + charts. `fresh` = new instructor: stats show "—" and the first-course card replaces the charts. */
  const overview = (isNew: boolean) => (
    <>
      <section className="stats-grid" aria-label="Overview">
        {/* Stats with no data show "—" and a caption, never "0 $" alone (UX doc §9) */}
        <Stat title="Total courses" to={isNew ? undefined : '/courses'} icon={<BookOpen />} value={isNew ? '—' : String(live.length)} caption={isNew ? 'No courses yet' : `${published} published · ${live.length - published} ${live.length - published === 1 ? 'draft' : 'drafts'}`} />
        <Stat title="Active students" to={isNew ? undefined : '/students'} icon={<Users />} value={isNew ? '—' : '1,248'} trend={isNew ? undefined : '+86'} caption={isNew ? 'No data yet' : 'vs. last 30 days'} />
        <Stat title="Total sessions" to={isNew ? undefined : '/courses'} icon={<PlayCircle />} value={isNew ? '—' : String(sessions)} caption={isNew ? 'No sessions yet' : 'Across all courses'} />
        <Stat title="Earnings" to={isNew ? undefined : '/earnings'} icon={<Banknote />} value={isNew ? '—' : '$8,420'} trend={isNew ? undefined : '+12%'} caption={isNew ? 'No earnings yet' : 'vs. last 30 days'} />
      </section>

      {isNew ? (
        <Card className="dashboard-empty">
          <EmptyState
            illustration="first" icon={<GraduationCap />}
            title="Create your first course"
            description="Turn what you know into a course. It takes about 30 minutes to publish your first one."
            action={createButton()}
          />
        </Card>
      ) : (
        <div className="dashboard-overview">
          {/* Figma Overview: Main column (fills) and Side column (360) on gap/lg */}
          <div className="dashboard-overview__main">
            <EnrollmentLine />
            <TopCourses />
          </div>
          <div className="dashboard-overview__side">
            <CompletionGauge value={72} target={80} />
            <UpcomingSessions />
          </div>
        </div>
      )}
    </>
  );

  return (
    <AppShell
      title={isNew ? 'Welcome, Sanaz.' : 'Welcome back, Sanaz.'}
      subtitle={isNew ? 'Let’s set up your first course.' : undefined}
      showTitle
      mobileTitle="Dashboard"
      actions={createButton()}
    >
      <DemoRegion id="dashboard.content" skeletonKind="dashboard" group="Dashboard" label="Overview" errorTitle="We couldn’t load your overview" empty={overview(true)}>
        {overview(isNew)}
      </DemoRegion>

      <ActionBar className="only-mobile" end={createButton(true)} />
    </AppShell>
  );
}
