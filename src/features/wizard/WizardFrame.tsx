import { useState, type ReactNode } from 'react';
import { FileQuestion } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { Course, WizardStep } from '../../data/types';
import { STEPS } from '../../data/types';
import { AppShell } from '../../components/composite';
import { Button, ButtonLink, Dialog, EmptyState, Tabs } from '../../components/core';
import { useStore } from '../../data/store';
import { useToast } from '../../app/toast';
import { SaveIndicator, type SaveState } from './useWizard';

/** Page frame shared by the 4 wizard steps: shell, title, Stepper, footer. */
export interface WizardFrameProps {
  step: WizardStep;
  course: Course | undefined;
  save: SaveState;
  goTo: (s: WizardStep) => void;
  back: string;
  /** One-page editor: section currently in view (defaults to `step`) */
  activeStep?: WizardStep;
  /** Sticky right column (Ready to publish?) */
  aside?: ReactNode;
  /** Sticky action bar: spans the whole content width, under both columns */
  footer?: ReactNode;
  children: ReactNode;
}

/** A draft with nothing typed yet is thrown away silently instead of asking. */
const isBlank = (c: Course) => !(c.title || c.subtitle || c.category || c.level || c.tags || c.description || c.cover || c.sessions.length);

export function WizardFrame({ step, course, save, goTo, back, activeStep, aside, footer, children }: WizardFrameProps) {
  const navigate = useNavigate();
  const toast = useToast();
  const { removeCourse } = useStore();
  /** U8: where the instructor tried to go while leaving the wizard (sidebar, breadcrumb, mobile back) */
  const [pending, setPending] = useState<string | null>(null);
  if (!course) {
    return (
      <AppShell title="Course not found" back="/courses" breadcrumb={[{ label: 'Home', to: '/' }, { label: 'Courses', to: '/courses' }, { label: 'Not found' }]}>
        <EmptyState
          icon={<FileQuestion />}
          title="We couldn't find this course"
          description="It may have been deleted, or the link is wrong."
          action={<ButtonLink to="/courses" appearance="outlined" intent="neutral">Back to courses</ButtonLink>}
        />
      </AppShell>
    );
  }
  // Figma step 03 titles the first step "Create new course" while a draft is being set up.
  const isNew = !course.title || (step === 'basic' && course.status === 'draft');

  /** Return false to stay on the page. Moving between wizard steps never asks; published courses autosave. */
  const guard = (to: string) => {
    if (to.startsWith(`/courses/${course.id}/`) || course.status !== 'draft') return true;
    if (isBlank(course)) {
      navigate(to);
      removeCourse(course.id);
      return false;
    }
    setPending(to);
    return false;
  };
  const leave = (discard: boolean) => {
    const to = pending ?? '/courses';
    setPending(null);
    navigate(to);
    if (discard) {
      removeCourse(course.id);
      toast.show({ tone: 'info', message: 'Course discarded.' });
    } else {
      toast.show({ tone: 'success', message: 'Draft saved. Find it under Courses → Drafts.' });
    }
  };
  return (
    <AppShell
      title={isNew ? 'Create new course' : course.title}
      mobileTitle={step === 'preview' ? 'Review & publish' : isNew ? 'Create new course' : course.title}
      status={<SaveIndicator state={save} />}
      back={back}
      breadcrumb={[{ label: 'Home', to: '/' }, { label: 'Courses', to: '/courses' }, { label: isNew ? 'New course' : course.title }]}
      onNavigate={guard}
    >
      <div className="editor-layout">
        <div className="editor-layout__main">
          {/* Sticky tabs: follow the section in view, click scrolls to it */}
          <div className="editor-tabs">
            <Tabs<WizardStep>
              appearance="plain"
              label="Course sections"
              items={STEPS.map((x) => ({ value: x.key, label: x.title }))}
              value={activeStep ?? step}
              onChange={goTo}
            />
          </div>
          {children}
        </div>
        {aside && <div className="editor-layout__aside">{aside}</div>}
      </div>
      {footer}
      <Dialog
        open={!!pending}
        title="Leave without finishing?"
        onClose={() => setPending(null)}
        actions={
          <>
            <Button fullWidth onClick={() => leave(false)}>Save draft and leave</Button>
            <Button fullWidth appearance="outlined" intent="danger" onClick={() => leave(true)}>Discard course</Button>
            <Button fullWidth appearance="outlined" intent="neutral" onClick={() => setPending(null)}>Keep editing</Button>
          </>
        }
      >
        “{course.title || 'Untitled course'}” isn’t published yet. Your changes are saved as a draft, so you can finish it later from Courses › Drafts, or discard it.
      </Dialog>
    </AppShell>
  );
}
