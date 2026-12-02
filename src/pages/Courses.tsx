import { FilePlus2, SearchX, Send } from 'lucide-react';
import { Plus } from '../components/icons';
import { useSearchParams } from 'react-router-dom';
import { ActionBar, AppShell, CourseCard } from '../components/composite';
import { Button, Card, EmptyState, Tabs } from '../components/core';
import { useStore } from '../data/store';
import { seedCourses } from '../data/seed';
import type { Course } from '../data/types';
import { CourseGridError, CourseGridSkeleton } from '../features/courses/CourseGridStates';
import { useCourseList } from '../features/courses/useCourseList';
import { courseLink, useStartCourse } from './Dashboard';
import './pages.css';

type Tab = 'all' | 'published' | 'draft';

/** 02 · Courses (Figma 250:2185) + Loading / Empty drafts / Load error states */
/** The six Figma courses (Step 02 · Courses, 250:2185) always come first, in Figma order; the user's own courses follow, newest first. */
const FIGMA_ORDER = seedCourses().map((c) => c.id);
function byFigmaOrder(a: Course, b: Course) {
  const ia = FIGMA_ORDER.indexOf(a.id);
  const ib = FIGMA_ORDER.indexOf(b.id);
  if (ia >= 0 || ib >= 0) return (ia < 0 ? -1 : ia) - (ib < 0 ? -1 : ib);
  return b.updatedAt - a.updatedAt;
}

export default function Courses() {
  const { courses: all } = useStore();
  // Figma 08 · Courses · Published: the user's own courses (newest first) come before the six Figma courses.
  // Empty drafts (no title yet) are left out so an abandoned "New course" click never shows an "Untitled" card.
  const courses = all.filter((c) => FIGMA_ORDER.includes(c.id) || c.title.trim() !== '');
  const { state, retry } = useCourseList();
  const start = useStartCourse();
  const [params, setParams] = useSearchParams();
  const tab = (params.get('tab') as Tab) || 'all';
  const q = (params.get('q') ?? '').trim().toLowerCase();

  const counts = {
    all: courses.length,
    published: courses.filter((c) => c.status === 'published').length,
    draft: courses.filter((c) => c.status === 'draft').length,
  };
  const list = courses
    .filter((c) => tab === 'all' || c.status === tab)
    .filter((c) => !q || c.title.toLowerCase().includes(q))
    .sort(byFigmaOrder);

  const setTab = (t: Tab) => {
    const next = new URLSearchParams(params);
    if (t === 'all') next.delete('tab');
    else next.set('tab', t);
    setParams(next, { replace: true });
  };

  const empty = () => {
    if (q) {
      return (
        <EmptyState
          icon={<SearchX />}
          title={`No courses match “${params.get('q')}”`}
          description="Check the spelling or try a shorter search."
          action={<Button appearance="outlined" intent="neutral" onClick={() => setParams({}, { replace: true })}>Clear search</Button>}
        />
      );
    }
    if (tab === 'draft') {
      return (
        <EmptyState
          icon={<FilePlus2 />}
          title="No drafts right now"
          description="Courses you start but haven’t published yet will appear here."
          action={<Button onClick={start}>Create course</Button>}
        />
      );
    }
    if (tab === 'published') {
      return (
        <EmptyState
          icon={<Send />}
          title="Nothing published yet"
          description="Publish a draft to make it visible to students."
          action={<Button appearance="outlined" intent="neutral" onClick={() => setTab('draft')}>See drafts</Button>}
        />
      );
    }
    return (
      <EmptyState
        icon={<FilePlus2 />}
        title="Create your first course"
        description="Turn what you know into a course. It takes about 30 minutes to publish your first one."
        action={<Button onClick={start}>Create course</Button>}
      />
    );
  };

  return (
    <AppShell title="My courses" subtitle="Create, edit and publish your courses.">
      <div className="toolbar">
        <Tabs<Tab>
          label="Filter courses by status"
          value={tab}
          onChange={setTab}
          panelId="courses-panel"
          items={[
            { value: 'published', label: 'Published', count: counts.published },
            { value: 'draft', label: 'Drafts', count: counts.draft },
            { value: 'all', label: 'All', count: counts.all },
          ]}
        />
        <Button leadingIcon={<Plus />} onClick={start}>New course</Button>
      </div>

      <div id="courses-panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
        {state === 'loading' && <CourseGridSkeleton />}
        {state === 'error' && <Card><CourseGridError onRetry={retry} /></Card>}
        {state === 'ready' && list.length === 0 && <Card>{empty()}</Card>}
        {state === 'ready' && list.length > 0 && (
          <div className="course-grid">
            {list.map((c) => <CourseCard key={c.id} course={c} to={courseLink(c)} />)}
          </div>
        )}
      </div>

      <ActionBar className="only-mobile" end={<Button fullWidth onClick={start}>New course</Button>} />
    </AppShell>
  );
}
