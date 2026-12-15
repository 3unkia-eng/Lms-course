import { useRef, useState } from 'react';
import { Info } from 'lucide-react';
import { BookOpen, CheckCircle2, ChevronRight, CircleEmpty, Clock, Eye, Globe, GraduationCap, Rocket } from '../components/icons';
import { useNavigate } from 'react-router-dom';
import { ActionBar, CourseCard, CourseCover, SessionRow } from '../components/composite';
import { Badge, Button, Card, Dialog } from '../components/core';
import { wait } from '../data/prototype';
import { useStore } from '../data/store';
import type { Course } from '../data/types';
import { STATUS_LABEL, formatMinutes, publishChecklist, totalMinutes } from '../data/rules';
import { useToast } from '../app/toast';
import { useWizard } from '../features/wizard/useWizard';
import { WizardFrame } from '../features/wizard/WizardFrame';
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
  return (
    <Card title="Curriculum" description="What students will see on the course page.">
      {course.sessions.length === 0 ? (
        <p className="text-body color-secondary">No sessions yet.</p>
      ) : (
        <ol className="session-list">
          {course.sessions.map((s, i) => (
            <SessionRow key={s.id} session={s} index={i} total={course.sessions.length} />
          ))}
        </ol>
      )}
    </Card>
  );
}

/** 06 · Preview, step 4 (Figma 252:3073) + Publish disabled / Publish failed */
export default function Preview() {
  const { course, save, goTo, settings } = useWizard('preview');
  const { updateCourse } = useStore();
  const toast = useToast();
  const navigate = useNavigate();
  const [publishing, setPublishing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const inFlight = useRef(false);

  if (!course) return <WizardFrame step="preview" course={course} save={save} goTo={goTo} back="/courses">{null}</WizardFrame>;

  const checks = publishChecklist(course);
  const unmet = checks.filter((c) => !c.ok);
  const reason = settings.offline
    ? 'You’re offline. Connect to publish.'
    : unmet.length > 1 ? `Finish ${unmet.length} items in the checklist to publish.` : unmet[0]?.fix;
  const canPublish = !reason;
  // Bug #8: a live course is never published twice. Its edits already autosave to the live page.
  const isLive = course.status === 'published';

  const publish = async () => {
    // F5: idempotent; a double click doesn't publish twice
    if (inFlight.current || !canPublish) return;
    setConfirming(false);
    inFlight.current = true;
    setPublishing(true);
    await wait(settings.latency + 600);
    if (settings.publishFails) {
      inFlight.current = false;
      setPublishing(false);
      // U5: status stays Draft, error toast with Retry
      toast.show({ tone: 'error', message: 'Couldn’t publish. Your course is still a draft.', actionLabel: 'Retry', onAction: publish });
      return;
    }
    updateCourse(course.id, { status: 'published', publishedAt: Date.now(), lastStep: 'preview' });
    navigate(`/courses/${course.id}/published`);
  };

  const checklistCard = (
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
        <Button fullWidth appearance="ghost" intent="neutral" onClick={() => goTo('sessions')}>Back to edit</Button>
      </div>
    </Card>
  );

  return (
    <WizardFrame step="preview" course={course} save={save} goTo={goTo} back={`/courses/${course.id}/sessions`}>
      <div className="wizard-grid">
        <div className="stack gap-xl">
          <div className="only-desktop"><CourseHeader course={course} /></div>
          <div className="only-mobile"><CourseCard course={course} meta="duration" /></div>
          <div className="only-desktop"><Curriculum course={course} /></div>
        </div>
        {checklistCard}
      </div>

      <ActionBar
        className="only-mobile"
        note={isLive ? undefined : reason}
        start={<Button appearance="ghost" intent="neutral" onClick={() => goTo('sessions')}>Back</Button>}
        end={isLive
          ? <Button leadingIcon={<Eye />} onClick={() => navigate(`/courses/${course.id}`)}>View course</Button>
          : <Button leadingIcon={<Rocket />} loading={publishing} disabled={!canPublish} onClick={() => setConfirming(true)}>{publishing ? 'Publishing…' : 'Publish course'}</Button>}
      />
      <Dialog
        open={confirming}
        title="Publish this course?"
        onClose={() => setConfirming(false)}
        actions={
          <>
            <Button fullWidth leadingIcon={<Rocket />} onClick={publish}>Publish course</Button>
            <Button fullWidth appearance="ghost" intent="neutral" onClick={() => setConfirming(false)}>Cancel</Button>
          </>
        }
      >
        {`“${course.title}” goes live and students can enroll right away. You can keep editing after it is published.`}
      </Dialog>
    </WizardFrame>
  );
}
