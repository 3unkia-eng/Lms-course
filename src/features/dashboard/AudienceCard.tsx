import { Card } from '../../components/core';
import './AudienceCard.css';

/** Audience (Figma Analytics 1811:23521): learner level split as a donut with the total in the centre. One use, so it lives in features/. */
const SEGMENTS = [
  { label: 'Beginner', value: 35, color: 'var(--colors-amber-600)' },
  { label: 'Intermediate', value: 25, color: 'var(--colors-amber-500)' },
  { label: 'Advanced', value: 15, color: 'var(--colors-amber-400)' },
  { label: 'Returning', value: 10, color: 'var(--colors-amber-200)' },
  { label: 'Not set', value: 15, color: 'var(--surface-secondary-default)' },
];
const R = 46;
const C = 2 * Math.PI * R;

export function AudienceCard() {
  let offset = 0;
  return (
    <Card title="Audience" className="audience" headingLevel={2}>
      <div className="audience__body">
        <div className="audience__donut">
          <svg viewBox="0 0 120 120" role="img" aria-label="Learners by level">
            {SEGMENTS.map((s) => {
              const len = (s.value / 100) * C;
              const el = <circle key={s.label} cx="60" cy="60" r={R} fill="none" stroke={s.color} strokeWidth="18" strokeDasharray={`${Math.max(len - 2, 0)} ${C}`} strokeDashoffset={-offset} transform="rotate(-90 60 60)" />;
              offset += len;
              return el;
            })}
          </svg>
          <div className="audience__total"><strong>4.8k</strong><span>Total</span></div>
        </div>
        <ul className="audience__legend">
          {SEGMENTS.map((s) => (
            <li key={s.label}><span className="audience__dot" style={{ background: s.color }} aria-hidden />{s.label}<span className="audience__leader" aria-hidden /><span className="audience__pct">{s.value}%</span></li>
          ))}
        </ul>
      </div>
    </Card>
  );
}
