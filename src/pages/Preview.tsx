import { useRef, useState } from 'react';
import { Play } from 'lucide-react';
import { BookOpen, CheckCircle2, ChevronRight, CircleEmpty, Clock, Eye, Globe, GraduationCap } from '../components/icons';
import { useNavigate } from 'react-router-dom';
import { CourseCard, CourseCover, SessionRow } from '../components/composite';
import { sessionCover } from '../components/composite/CourseCard/CourseCover';
import { Badge, Button, Card, Dialog } from '../components/core';
import { SESSION_EVENTS } from '../data/sessionEvents';
import { usePrototype, wait } from '../data/prototype';
import { useDemoControl, failOption } from '../data/demo';
import { useStore } from '../data/store';
import type { Course } from '../data/types';
import { STATUS_LABEL, formatMinutes, publishChecklist, totalMinutes } from '../data/rules';
import { useToast } from '../app/toast';
import { SessionPlayer } from '../features/player/SessionPlayer';
import { useWizard } from '../features/wizard/useWizard';
import './pages.css';

/** `onPlay` makes the cover a play button for the first session (students expect to click the picture). */
export function CourseHeader({ course, onPlay }: { course: Course; onPlay?: () => void }) {
  const n = course.sessions.length;
  const cover = <CourseCover course={course} size="preview" />;
  return (
    <Card>
      <div className="course-header">
        {onPlay && n > 0 ? (
          <button type="button" className="course-header__play" onClick={onPlay} aria-label={`Play the first session: ${course.sessions[0].title}`}>
            {cover}
            <span className="course-header__play-icon" aria-hidden><Play /></span>
          </button>
        ) : cover}
        <div className="course-header__info">
          <Badge status={course.status}>{STATUS_LABEL[course.status]}</Badge>
          <h2 className="course-header__title">{course.title || 'Untitled course'}</h2>
          {course.description && <p className="course-header__description clamp-2">{course.description}</p>}
          <ul className="meta-list" aria-label="Course facts">
            {course.level && <li className="meta-list__item"><GraduationCap aria-hidden />{course.level}</li>}
            {course.language && <li className="meta-list__item"><Globe aria-hidden />{course.language}</li>}
            <li className="meta-list__item"><BookOpen aria-hidden />{n} {n === 1 ? 'session' : 'sessions'}</li>
            <li className="meta-list__item"><Clock aria-hidden />{formatMinutes(totalMinutes(course))}</li>
          </ul>
        </div>
      </div>
    </Card>
  );
}

/** `editable` (the create-course page): the same list carries drag handle, play, edit and delete, so sessions appear once, here. */
export function Curriculum({ course, playing: ctl, setPlaying: setCtl, editable = false }: { course: Course; playing?: number | null; setPlaying?: (i: number | null) => void; editable?: boolean }) {
  const [own, setOwn] = useState<number | null>(null);
  const { removeSession, moveSession, reorderSession, updateCourse } = useStore();
  const toast = useToast();
  /** Asked first, like every destructive action (Delete course, Discard course): a mis-click is easy next to Edit */
  const [deleting, setDeleting] = useState<{ id: string; i: number; title: string } | null>(null);
  const onDelete = (id: string, i: number) => {
    const before = course.sessions;
    removeSession(course.id, id);
    window.dispatchEvent(new CustomEvent(SESSION_EVENTS.deleted, { detail: id }));
    toast.show({ tone: 'info', message: `Session ${i + 1} deleted`, actionLabel: 'Undo', onAction: () => updateCourse(course.id, { sessions: before }), duration: 6000 });
  };
  const playing = ctl === undefined ? own : ctl;
  const setPlaying = setCtl ?? setOwn;
  return (
    <Card title="Curriculum" description={editable && course.sessions.length > 1 ? 'What students will see on the course page. Drag the handle to reorder.' : 'What students will see on the course page.'}>
      {course.sessions.length === 0 ? (
        <p className="text-body color-secondary">{editable ? 'No sessions yet. Add one in Sessions above.' : 'No sessions yet.'}</p>
      ) : (
        <ol className="session-list">
          {course.sessions.map((s, i) => (
            editable ? (
              <SessionRow
                key={s.id}
                session={s}
                index={i}
                total={course.sessions.length}
                editable
                onPlay={() => setPlaying(i)}
                onEdit={() => window.dispatchEvent(new CustomEvent(SESSION_EVENTS.edit, { detail: s.id }))}
                onDelete={() => setDeleting({ id: s.id, i, title: s.title })}
                onMove={(dir) => moveSession(course.id, s.id, dir)}
                onReorder={(to) => reorderSession(course.id, s.id, to)}
              />
            ) : (
              <SessionRow key={s.id} session={s} index={i} total={course.sessions.length} cover={sessionCover(course)} onOpen={() => setPlaying(i)} />
            )
          ))}
        </ol>
      )}
      <Dialog
        open={!!deleting}
        title={`Delete “${deleting?.title ?? ''}”?`}
        onClose={() => setDeleting(null)}
        actions={
          <>
            <Button fullWidth intent="danger" onClick={() => { if (deleting) onDelete(deleting.id, deleting.i); setDeleting(null); }}>Delete session</Button>
            <Button fullWidth appearance="outlined" intent="neutral" onClick={() => setDeleting(null)}>Cancel</Button>
          </>
        }
      >
        The session and its uploaded file are removed from this course. You can undo right after.
      </Dialog>
      <SessionPlayer course={course} index={playing} onClose={() => setPlaying(null)} onSelect={setPlaying} />
    </Card>
  );
}

/** Course header + curriculum sharing one player, so the cover and the rows open the same session player. */
export function CourseOverview({ course }: { course: Course }) {
  const [playing, setPlaying] = useState<number | null>(null);
  return (
    <>
      <CourseHeader course={course} onPlay={() => setPlaying(0)} />
      <Curriculum course={course} playing={playing} setPlaying={setPlaying} />
    </>
  );
}

/** Publish logic shared by the Review section and the page footer. */
export function usePublish(course: Course | undefined) {
  const { settings } = usePrototype();
  const publishResult = useDemoControl({ id: 'publish.result', group: 'Publish', label: 'Publish', options: failOption('Fails (error toast + Retry)') });
  const { updateCourse } = useStore();
  const toast = useToast();
  const navigate = useNavigate();
  const [publishing, setPublishing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const inFlight = useRef(false);
  const checks = course ? publishChecklist(course) : [];
  const unmet = checks.filter((c) => !c.ok);
  const reason = settings.offline
    ? 'You’re offline. Connect to publish.'
    : unmet.length > 1 ? `Finish ${unmet.length} items in the checklist to publish.` : unmet[0]?.fix;
  const canPublish = !reason;
  /** For the Publish tooltip: what is still missing */
  const missing = settings.offline ? reason : unmet.length ? `Still needed: ${unmet.map((c) => c.label.toLowerCase()).join(', ')}.` : undefined;
  // Bug #8: a live course is never published twice. Its edits already autosave to the live page.
  const isLive = course?.status === 'published';

  const publish = async () => {
    // F5: idempotent; a double click doesn't publish twice
    if (!course || inFlight.current || !canPublish) return;
    setConfirming(false);
    inFlight.current = true;
    setPublishing(true);
    await wait(settings.latency + 600);
    if (publishResult === 'fails') {
      inFlight.current = false;
      setPublishing(false);
      // U5: status stays Draft, error toast with Retry
      toast.show({ tone: 'error', message: 'Couldn’t publish. Your course is still a draft.', actionLabel: 'Retry', onAction: publish });
      return;
    }
    updateCourse(course.id, { status: 'published', publishedAt: Date.now(), lastStep: 'preview' });
    navigate(`/courses/${course.id}/published`);
  };
  return { checks, reason, missing, canPublish, isLive, publishing, confirming, setConfirming, publish };
}
export type PublishState = ReturnType<typeof usePublish>;

/** Sticky aside of the one-page editor (Figma "Ready to publish?" card) */
export function PublishPanel({ course, p }: { course: Course; p: PublishState }) {
  const { goTo } = useWizard('preview');
  const navigate = useNavigate();
  const { checks, canPublish, isLive } = p;
  const done = checks.filter((c) => c.ok).length;

  return (
    <Card
      title={isLive ? 'Your course is live' : 'Ready to publish?'}
      description={isLive ? 'Changes save automatically and enrolled students see them right away.' : `${done} of ${checks.length} ready${canPublish ? '. Everything looks good, publish from the bar below.' : '. Finish the rest to publish.'}`}
      as="aside"
    >
      {/* Status list, not checkboxes: the system ticks items itself. Each row opens the step that fixes it. */}
      <ul className="checklist" aria-label="Publish checklist">
        {checks.map((c) => (
          <li key={c.key}>
            <button
              type="button"
              className={`checklist__item ${c.ok ? 'checklist__item--done' : 'checklist__item--todo'}`}
              onClick={() => goTo(c.step)}
            >
              {c.ok
                ? <CheckCircle2 className="checklist__icon" aria-hidden />
                : <CircleEmpty className="checklist__icon" aria-hidden />}
              <span className="checklist__text">
                <span className="checklist__label">{c.label}<span className="visually-hidden">{c.ok ? ', done' : ', to do'}</span></span>
                <span className="checklist__hint">{c.ok ? 'Done' : c.fix}</span>
              </span>
              <ChevronRight className="checklist__chevron" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      <div className="status-row">
        <span>Current status</span>
        <Badge status={course.status}>{STATUS_LABEL[course.status]}</Badge>
      </div>
      <div className="publish-actions only-desktop">
        {/* Publish lives in the footer bar; the card only previews the student view */}
        <Button
          fullWidth
          appearance="outlined"
          intent="neutral"
          leadingIcon={<Eye />}
          onClick={() => navigate(`/courses/${course.id}`)}
        >
          {isLive ? 'View course' : 'Preview course'}
        </Button>
      </div>
    </Card>
  );
}

/** Section 4 · Review & publish: course summary and curriculum (the checklist lives in PublishPanel) */
export default function ReviewSection({ course }: { course: Course }) {
  return (
    <section id="section-preview" className="editor-section" aria-label="Review and publish">
      <div className="wizard-grid">
        <div className="stack gap-xl">
          <div className="only-desktop"><CourseHeader course={course} /></div>
          <div className="only-mobile"><CourseCard course={course} meta="duration" /></div>
          <Curriculum course={course} editable />
        </div>
      </div>
    </section>
  );
}
