import { Archive, ArchiveRestore, Copy, Eye, FilePlus2, Pencil, SearchX, Send, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Plus } from '../components/icons';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useToast } from '../app/toast';
import { ActionBar, AppShell } from '../components/composite';
import { Button, Card, Dialog, EmptyState, Tabs, type MenuItem } from '../components/core';
import { useStore } from '../data/store';
import { seedCourses } from '../data/seed';
import type { Course } from '../data/types';
import { CourseGridError, CourseGridSkeleton } from '../features/courses/CourseGridStates';
import { CourseTable } from '../features/courses/CourseTable';
import { useDemoControl, failOption } from '../data/demo';
import { useCourseList } from '../features/courses/useCourseList';
import { courseLink, useStartCourse } from './Dashboard';
import './pages.css';

type Tab = 'all' | 'published' | 'draft' | 'archived';

/** 02 · Courses (Figma 250:2185) + Loading / Empty drafts / Load error states */
/** The six Figma courses (Step 02 · Courses, 250:2185) always come first, in Figma order; the user's own courses follow, newest first. */
const FIGMA_ORDER = seedCourses().map((c) => c.id);
function byFigmaOrder(a: Course, b: Course) {
  const ia = FIGMA_ORDER.indexOf(a.id);
  const ib = FIGMA_ORDER.indexOf(b.id);
  if (ia >= 0 || ib >= 0) return (ia < 0 ? Infinity : ia) - (ib < 0 ? Infinity : ib);
  return b.updatedAt - a.updatedAt;
}

export default function Courses() {
  const { courses: stored, createCourse, updateCourse, removeCourse } = useStore();
  // A brand-new course has no title yet and is not listed until the author names it (no "Untitled course" row).
  const all = stored.filter((c) => c.title.trim());
  const navigate = useNavigate();
  const toast = useToast();
  const [deleting, setDeleting] = useState<Course | null>(null);
  const deleteResult = useDemoControl({ id: 'courses.delete', group: 'Delete course', label: 'Delete', dialog: true, target: 'dialog[open]', options: failOption('Fails') }, !!deleting);

  /** Course card › Action menu */
  const actionsFor = (c: Course): MenuItem[] => [
    { label: 'Edit course', icon: <Pencil />, onSelect: () => navigate(`/courses/${c.id}/basic`) },
    { label: c.status === 'published' ? 'View course page' : 'Preview', icon: <Eye />, onSelect: () => navigate(c.status === 'published' ? `/courses/${c.id}` : `/courses/${c.id}/preview`) },
    {
      label: 'Duplicate', icon: <Copy />, onSelect: () => {
        const copy = createCourse();
        const { id: _id, status: _s, students: _st, ...rest } = c;
        updateCourse(copy.id, { ...rest, title: `${c.title} (copy)`, status: 'draft', students: 0, lastStep: 'basic' });
        toast.show({ tone: 'success', message: `“${c.title}” duplicated as a draft.` });
        navigate(`/courses/${copy.id}/basic`);
      },
    },
    c.status === 'archived'
      ? { label: 'Restore as draft', icon: <ArchiveRestore />, onSelect: () => { updateCourse(c.id, { status: 'draft' }); toast.show({ tone: 'success', message: `“${c.title}” restored as a draft.` }); } }
      : { label: 'Archive', icon: <Archive />, onSelect: () => { updateCourse(c.id, { status: 'archived' }); toast.show({ tone: 'success', message: `“${c.title}” archived. Students keep their access.` }); } },
    { label: 'Delete', icon: <Trash2 />, danger: true, dividerBefore: true, onSelect: () => setDeleting(c) },
  ];
  // Figma courses first (250:2257), then every course the instructor created (draft, published or archived), newest first.
  const courses = all;
  const { state, retry, empty: forceEmpty } = useCourseList();
  const start = useStartCourse();
  const [params, setParams] = useSearchParams();
  const tab = (params.get('tab') as Tab) || 'all';
  const q = (params.get('q') ?? '').trim().toLowerCase();

  const counts = {
    all: courses.length,
    published: courses.filter((c) => c.status === 'published').length,
    draft: courses.filter((c) => c.status === 'draft').length,
    archived: courses.filter((c) => c.status === 'archived').length,
  };
  // Loading / load error: the counts aren't known yet, so the tabs show none (bug #16)
  const ready = state === 'ready';
  const list = (forceEmpty ? [] : courses)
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
          illustration="empty" icon={<SearchX />}
          title={`No courses match “${params.get('q')}”`}
          description="Check the spelling or try a shorter search."
          action={<Button appearance="outlined" intent="neutral" onClick={() => setParams({}, { replace: true })}>Clear search</Button>}
        />
      );
    }
    if (tab === 'draft') {
      return (
        <EmptyState
          illustration="empty" icon={<FilePlus2 />}
          title="No drafts right now"
          description="Courses you start but haven’t published yet will appear here."
          action={<Button onClick={start}>Create course</Button>}
        />
      );
    }
    if (tab === 'archived') {
      return (
        <EmptyState
          illustration="empty" icon={<Archive />}
          title="No archived courses"
          description="Archived courses are hidden from new students. Existing students keep their access."
          action={<Button appearance="outlined" intent="neutral" onClick={() => setTab('all')}>See all courses</Button>}
        />
      );
    }
    if (tab === 'published') {
      return (
        <EmptyState
          illustration="empty" icon={<Send />}
          title="Nothing published yet"
          description="Publish a draft to make it visible to students."
          action={<Button appearance="outlined" intent="neutral" onClick={() => setTab('draft')}>See drafts</Button>}
        />
      );
    }
    return (
      <EmptyState
        illustration="first" icon={<FilePlus2 />}
        title="Create your first course"
        description="Turn what you know into a course. It takes about 30 minutes to publish your first one."
        action={<Button onClick={start}>Create course</Button>}
      />
    );
  };

  return (
    <AppShell title="Courses">
      <div className="toolbar toolbar--between courses-toolbar">
        <Tabs<Tab>
          appearance="segmented"
          label="Filter courses by status"
          value={tab}
          onChange={setTab}
          panelId="courses-panel"
          items={[
            { value: 'all', label: 'All', count: ready ? counts.all : undefined },
            { value: 'published', label: 'Published', count: ready ? counts.published : undefined },
            { value: 'draft', label: 'Drafts', count: ready ? counts.draft : undefined },
            ...(counts.archived || tab === 'archived' ? [{ value: 'archived' as Tab, label: 'Archived', count: ready ? counts.archived : undefined }] : []),
          ]}
        />
        <Button leadingIcon={<Plus />} onClick={start}>New course</Button>
      </div>

      <div id="courses-panel" data-demo-region="courses.list" role="tabpanel" aria-labelledby={`tab-${tab}`}>
        {state === 'loading' && <CourseGridSkeleton />}
        {state === 'error' && <Card><CourseGridError onRetry={retry} /></Card>}
        {state === 'ready' && list.length === 0 && <Card>{empty()}</Card>}
        {state === 'ready' && list.length > 0 && (
          <CourseTable courses={list} to={courseLink} actions={actionsFor} />
        )}
      </div>

      <ActionBar className="only-mobile" end={<Button fullWidth onClick={start}>New course</Button>} />

      <Dialog
        open={!!deleting}
        title={`Delete “${deleting?.title ?? ''}”?`}
        onClose={() => setDeleting(null)}
        actions={
          <>
            <Button fullWidth intent="danger" onClick={() => {
              if (deleteResult === 'fails') { toast.show({ tone: 'error', message: 'Couldn’t delete the course. Nothing was removed.' }); return; }
              removeCourse(deleting!.id); toast.show({ tone: 'success', message: `“${deleting!.title}” deleted.` }); setDeleting(null);
            }}>Delete course</Button>
            <Button fullWidth appearance="outlined" intent="neutral" onClick={() => setDeleting(null)}>Cancel</Button>
          </>
        }
      >
        {deleting && deleting.students > 0
          ? `${deleting.students.toLocaleString('en-US')} students lose access. This can’t be undone. Archive it instead if you only want to hide it.`
          : 'The course and its sessions are removed. This can’t be undone.'}
      </Dialog>
    </AppShell>
  );
}
