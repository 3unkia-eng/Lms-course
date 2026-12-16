import { useRef } from 'react';
import { CheckCircle2 } from '../components/icons';
import { Card, Input, ListInput } from '../components/core';
import { useStore } from '../data/store';
import { CATEGORIES, LANGUAGES, LEVELS } from '../data/types';
import { SUBTITLE_MAX, TITLE_MAX, validateBasic } from '../data/rules';
import { useWizard } from '../features/wizard/useWizard';
import './pages.css';

const opts = (list: string[]) => list.map((v) => ({ value: v, label: v }));
const TIPS = [
  'Keep the title short and specific',
  'Choose the category students search',
  'Match the level to your audience',
  'Add 3–5 tags to improve discovery',
];

/** Section 1 · Basic info (Figma create-course page). Errors show after a blocked publish (`showErrors`). */
export default function CreateCourse({ showErrors = false }: { showErrors?: boolean }) {
  const { course, update } = useWizard('basic');
  const { courses } = useStore();
  const refs = {
    title: useRef<HTMLInputElement & HTMLTextAreaElement & HTMLSelectElement>(null),
    category: useRef<HTMLInputElement & HTMLTextAreaElement & HTMLSelectElement>(null),
    level: useRef<HTMLInputElement & HTMLTextAreaElement & HTMLSelectElement>(null),
  };

  if (!course) return null;
  const errors = showErrors ? validateBasic(course) : {};
  const set = (field: keyof typeof course) => (value: string) => update({ [field]: value });

  // U7: duplicate title is allowed but flagged
  const duplicate = courses.some((c) => c.id !== course.id && c.title.trim().toLowerCase() === course.title.trim().toLowerCase() && c.title.trim());

  return (
    <section id="section-basic" className="editor-section" aria-label="Basic info">
      <div className="wizard-grid">
        <Card title="Basic information" description="Give your course a clear title and choose where it belongs.">
          <Input
            ref={refs.title}
            id="field-title"
            label="Course title"
            value={course.title}
            onChange={set('title')}
            placeholder="e.g. Introduction to UI Design"
            maxLength={TITLE_MAX}
            error={errors.title}
            helper={duplicate ? 'You already have a course with this title. You can keep it, but students may confuse them.' : undefined}
            required
          />
          <div className="field-row">
            <Input ref={refs.category} id="field-category" label="Category" value={course.category} onChange={set('category')} options={opts(CATEGORIES)} placeholder="Select a category" error={errors.category} required />
            <Input ref={refs.level} id="field-level" label="Level" value={course.level} onChange={set('level')} options={opts(LEVELS)} placeholder="Select a level" error={errors.level} required />
          </div>
          <div className="field-row">
            <Input label="Language" value={course.language} onChange={set('language')} options={opts(LANGUAGES)} />
            <ListInput variant="chips" label="Tags" value={course.tags} onChange={set('tags')} placeholder="Type a tag and press Enter" helper="Press Enter to add. 3–5 tags work best." max={8} />
          </div>
          <Input label="Subtitle (optional)" value={course.subtitle} onChange={set('subtitle')} placeholder="A short one-line summary of your course" maxLength={SUBTITLE_MAX} />
        </Card>

        <Card title="Tips for a great course" description="4 quick wins before you continue" as="aside" className="only-desktop">
          <ul className="tips">
            {TIPS.map((t) => (
              <li className="tip" key={t}><CheckCircle2 aria-hidden />{t}</li>
            ))}
          </ul>
        </Card>
      </div>
    </section>
  );
}
