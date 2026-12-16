import { useRef, useState } from 'react';
import { Info } from 'lucide-react';
import { BookOpen, CheckCircle2, ChevronRight, CircleEmpty, Clock, Eye, Globe, GraduationCap, Rocket } from '../components/icons';
import { useNavigate } from 'react-router-dom';
import { CourseCard, CourseCover, SessionRow } from '../components/composite';
import { Badge, Button, Card } from '../components/core';
import { usePrototype, wait } from '../data/prototype';
import { useDemoControl, failOption } from '../data/demo';
import { useStore } from '../data/store';
import type { Course } from '../data/types';
import { STATUS_LABEL, formatMinutes, publishChecklist, totalMinutes } from '../data/rules';
import { useToast } from '../app/toast';
import { SessionPlayer } from '../features/player/SessionPlayer';
import { useWizard } from '../features/wizard/useWizard';
import './pages.css';

export function CourseHeader({ course }: { course: Course }) {
  const n = course.sessions.length;
  return (
    <Card>
      <div className="course-header">
        <CourseCover course={course} size="preview" />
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

export function Curriculum({ course }: { course: Course }) {
  const [playing, setPlaying] = useState<number | null>(null);
  return (
    <Card title="Curriculum" description="What students will see on the course page.">
      {course.sessions.length === 0 ? (
        <p className="text-body color-secondary">No sessions yet.</p>
      ) : (
        <ol className="session-list">
          {course.sessions.map((s, i) => (
            <SessionRow key={s.id} session={s} index={i} total={course.sessions.length} onOpen={() => setPlaying(i)} />
          ))}
        </ol>
      )}
      <SessionPlayer course={course} index={playing} onClose={() => setPlaying(null)} onSelect={setPlaying} />
    </Card>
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
  return { checks, reason, canPublish, isLive, publishing, confirming, setConfirming, publish };
}
export type PublishState = ReturnType<typeof usePublish>;

/** Sticky aside of the one-page editor (Figma "Ready to publish?" card) */
export function PublishPanel({ course, p }: { course: Course; p: PublishState }) {
  const { goTo } = useWizard('preview');
  const navigate = useNavigate();
  const { checks, reason, canPublish, isLive, publishing, setConfirming } = p;

  return (
    <Card
      title={isLive ? 'Your course is live' : 'Ready to publish?'}
      description={isLive ? 'Changes save automatically and enrolled students see them right away.' : canPublish ? 'Everything looks good. Check the list before going live.' : `${checks.filter((c) => !c.ok).length} item${checks.filter((c) => !c.ok).length === 1 ? '' : 's'} left before you can publish.`}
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
        {isLive ? (
          <Button fullWidth leadingIcon={<Eye />} onClick={() => navigate(`/courses/${course.id}`)}>View course</Button>
        ) : (
          <>
        {reason && (
          <p className="publish-reason" id="publish-reason"><Info aria-hidden className="lms-button__icon" />{reason}</p>
        )}
        <Button
          fullWidth
          leadingIcon={<Rocket />}
          loading={publishing}
          disabled={!canPublish}
          aria-describedby={reason ? 'publish-reason' : undefined}
          onClick={() => setConfirming(true)}
        >
          {publishing ? 'Publishing…' : 'Publish course'}
        </Button>
          </>
        )}
        <Button fullWidth appearance="outlined" onClick={() => goTo('basic')}>Back to edit</Button>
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
          <div className="only-desktop"><Curriculum course={course} /></div>
        </div>
      </div>
    </section>
  );
}
