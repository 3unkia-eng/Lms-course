import { useEffect, useLayoutEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Rocket } from '../components/icons';
import { ActionBar } from '../components/composite';
import { Alert, Button, Dialog, Tooltip } from '../components/core';
import { useDemoValues } from '../data/demo';
import { useStore } from '../data/store';
import { STEPS, type WizardStep } from '../data/types';
import { useToast } from '../app/toast';
import { SaveSink, useWizard, type SaveState } from '../features/wizard/useWizard';
import { WizardFrame } from '../features/wizard/WizardFrame';
import CreateCourse from './CreateCourse';
import CourseDetails from './CourseDetails';
import AddSessions from './AddSessions';
import ReviewSection, { PublishPanel, usePublish } from './Preview';
import './pages.css';

/**
 * Create course as ONE scrolling page (Figma 2026-12-10 "one page"): Basic info, Course details,
 * Sessions and Review & publish stack as sections. The Stepper is a sticky scroll-spy: it follows the
 * section in view and jumps to a section on click. Publish asks for confirmation, then opens Published.
 */
export default function CourseEditor() {
  const { course, goTo, settings } = useWizard('basic');
  const demo = useDemoValues();
  const { removeCourse } = useStore();
  const toast = useToast();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [save, setSave] = useState<SaveState>('idle');
  const [active, setActive] = useState<WizardStep>('basic');
  const [showErrors, setShowErrors] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const p = usePublish(course);

  // Open on the section the link points to (/basic, /details, /sessions, /preview)
  const first = pathname.split('/').pop() as WizardStep;
  useEffect(() => {
    if (!course || first === 'basic') return;
    const t = window.setTimeout(() => goTo(first), 50);
    return () => window.clearTimeout(t);
  // Only when a different course opens.
  }, [course?.id]);

  // The Stepper sticks below the fixed Topbar: measure it instead of guessing a height.
  useLayoutEffect(() => {
    const topbar = document.querySelector<HTMLElement>('.app-shell__topbar');
    const el = document.documentElement;
    if (!topbar) return;
    const apply = () => el.style.setProperty('--editor-sticky-top', `${topbar.offsetHeight}px`);
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(topbar);
    return () => ro.disconnect();
  }, [course?.id]);

  // Scroll-spy: the active tab is the last section whose top has passed the sticky line;
  // at the very bottom the last section wins (it is too short to reach the line on its own).
  useEffect(() => {
    if (!course) return;
    const keys = STEPS.map((s) => s.key);
    const update = () => {
      const line = (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--editor-sticky-top')) || 0) + 120;
      let current: WizardStep = keys[0];
      for (const k of keys) {
        const el = document.getElementById(`section-${k}`);
        if (el && el.getBoundingClientRect().top <= line) current = k;
      }
      const scroller = document.querySelector<HTMLElement>('.app-shell__content, main') ?? document.documentElement;
      const doc = document.scrollingElement ?? document.documentElement;
      const atEnd = [scroller, doc].some((n) => n.scrollHeight > n.clientHeight + 8 && n.scrollTop + n.clientHeight >= n.scrollHeight - 8);
      if (atEnd) current = keys[keys.length - 1];
      setActive(current);
    };
    update();
    document.addEventListener('scroll', update, { capture: true, passive: true });
    window.addEventListener('resize', update);
    return () => { document.removeEventListener('scroll', update, true); window.removeEventListener('resize', update); };
  }, [course?.id]);

  const hasContent = !!(course && (course.title || course.category || course.level || course.subtitle || course.tags || course.description || course.cover || course.sessions.length));
  const onCancel = () => {
    if (!course) return;
    if (!hasContent) { removeCourse(course.id); navigate('/courses'); } else setLeaving(true);
  };
  const onSaveDraft = () => {
    toast.show({ tone: settings.offline ? 'info' : 'success', message: settings.offline ? 'Draft saved on this device. It will sync when you’re online.' : 'Draft saved' });
  };

  /** Publish with something missing: show what, and scroll to the first missing section. */
  const onPublish = () => {
    if (p.isLive) { navigate(`/courses/${course!.id}`); return; }
    if (p.reason && !settings.offline) {
      setShowErrors(true);
      const miss = p.checks.find((c) => !c.ok);
      if (miss) goTo(miss.step);
      toast.show({ tone: 'error', message: p.reason });
      return;
    }
    if (p.reason) { toast.show({ tone: 'error', message: p.reason }); return; }
    p.setConfirming(true);
  };

  return (
    <SaveSink.Provider value={setSave}>
      <WizardFrame step="basic" activeStep={active} course={course} save={save} goTo={goTo} back="/courses" aside={course ? <PublishPanel course={course} p={p} /> : undefined}>
        {save === 'error' && (
          <Alert
            tone="warning"
            title="Changes not saved"
            description="We’ll keep trying. Your edits stay on this device until the connection is back."
            action={<Button size="sm" appearance="outlined" intent="neutral" onClick={() => { setSave('saving'); window.setTimeout(() => setSave(demo['editor.save'] === 'fails' ? 'error' : 'saved'), Math.max(settings.latency, 300)); }}>Retry</Button>}
          />
        )}
        {course && (
          <div className="editor">
            <CreateCourse showErrors={showErrors} />
            <CourseDetails showErrors={showErrors} />
            <AddSessions />
            <ReviewSection course={course} />
            {/* Figma "Footer actions": Cancel on the left, Save as draft + Publish on the right (desktop and mobile) */}
            <ActionBar
              hideStartOnMobile
              start={<Button appearance="outlined" intent="neutral" onClick={onCancel}>Cancel</Button>}
              note={p.isLive ? undefined : p.reason}
              end={
                <>
                  {/* A live course saves by itself: "Save as draft" would only say "Draft saved" on a published course */}
                  {!p.isLive && <Button appearance="outlined" intent="neutral" onClick={onSaveDraft}>Save as draft</Button>}
                  {/* Disabled until the checklist is complete; the tooltip says what is missing */}
                  <Tooltip text={!p.isLive && !p.canPublish ? p.missing : undefined} focusable>
                    <Button leadingIcon={<Rocket />} loading={p.publishing} disabled={!p.isLive && !p.canPublish} onClick={onPublish}>{p.isLive ? 'View course' : p.publishing ? 'Publishing…' : 'Publish course'}</Button>
                  </Tooltip>
                </>
              }
            />
            <Dialog
              open={p.confirming}
              title="Publish this course?"
              onClose={() => p.setConfirming(false)}
              actions={
                <>
                  <Button fullWidth leadingIcon={<Rocket />} onClick={p.publish}>Publish course</Button>
                  <Button fullWidth appearance="outlined" intent="neutral" onClick={() => p.setConfirming(false)}>Cancel</Button>
                </>
              }
            >
              {`“${course.title}” goes live and students can enroll right away. You can keep editing after it is published.`}
            </Dialog>
            <Dialog
              open={leaving}
              title="Leave without finishing?"
              onClose={() => setLeaving(false)}
              actions={
                <>
                  <Button fullWidth onClick={() => { setLeaving(false); toast.show({ tone: 'success', message: 'Draft saved. Find it under Courses → Drafts.' }); navigate('/courses?tab=draft'); }}>Save draft and leave</Button>
                  <Button fullWidth appearance="outlined" intent="danger" onClick={() => { removeCourse(course.id); setLeaving(false); navigate('/courses'); }}>Discard course</Button>
                  <Button fullWidth appearance="outlined" intent="neutral" onClick={() => setLeaving(false)}>Keep editing</Button>
                </>
              }
            >
              Your changes are saved as a draft. You can keep it and finish later, or discard this course.
            </Dialog>
          </div>
        )}
      </WizardFrame>
    </SaveSink.Provider>
  );
}
