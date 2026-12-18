import { useState, type FocusEvent, type MouseEvent } from 'react';
import { CalendarX2 } from 'lucide-react';
import { AppShell } from '../components/composite';
import { Card, EmptyState } from '../components/core';
import './Schedule.css';
import { DemoRegion } from '../features/demo/DemoRegion';

/**
 * Schedule (Figma "Schedule" 1676:12617): a week timeline. One row per day, a time axis on top
 * (10:00–17:00, current hour highlighted), events placed by start and end time with a coloured type bar.
 */
type Kind = 'exam' | 'lecture' | 'workshop';
interface Ev { id: string; day: number; kind: Kind; title: string; sub?: string; start: number; end: number; tone: 'warning' | 'error' | 'success' }

const FROM = 10;
const TO = 17.5;
const DAYS: { n: number; label: string }[] = [
  { n: 10, label: 'Sat' }, { n: 11, label: 'Sun' }, { n: 12, label: 'Mon' }, { n: 13, label: 'Tue' }, { n: 14, label: 'Wed' }, { n: 15, label: 'Thu' }, { n: 16, label: 'Fri' },
];
const EVENTS: Ev[] = [
  { id: 'e1', day: 10, kind: 'exam', title: 'Exam', sub: 'Portfolio review · Cohort 3', start: 11, end: 12.6, tone: 'warning' },
  { id: 'e2', day: 11, kind: 'lecture', title: 'Lecture', sub: 'UX design', start: 13.5, end: 15.8, tone: 'warning' },
  { id: 'e3', day: 12, kind: 'lecture', title: 'Lecture', sub: 'UX design', start: 12.5, end: 13.8, tone: 'error' },
  { id: 'e4', day: 12, kind: 'lecture', title: 'Lecture', sub: 'UX design', start: 16, end: 17.5, tone: 'warning' },
  { id: 'e5', day: 13, kind: 'workshop', title: 'Workshop', sub: 'UX Research Basics', start: 12.4, end: 14.7, tone: 'success' },
  { id: 'e6', day: 14, kind: 'workshop', title: 'Workshop', sub: 'UX Research Basics', start: 10.9, end: 13.2, tone: 'warning' },
  { id: 'e7', day: 15, kind: 'workshop', title: 'Workshop', sub: 'UX Research Basics', start: 14.5, end: 16.8, tone: 'error' },
  { id: 'e8', day: 16, kind: 'workshop', title: 'Workshop', sub: 'UX Research Basics', start: 10.8, end: 13, tone: 'success' },
];
const HOURS = [10, 11, 12, 13, 14, 15, 16, 17];
const NOW = 14;
const hhmm = (h: number) => `${Math.floor(h)}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`;
const TOPIC: Record<string, string> = {
  e1: 'Review of each student’s portfolio with written feedback.',
  e2: 'Introduction to UX design: goals, users and the design process.',
  e3: 'Introduction to UX design: goals, users and the design process.',
  e4: 'Introduction to UX design: goals, users and the design process.',
  e5: 'Hands-on practice: planning and running user interviews.',
  e6: 'Hands-on practice: planning and running user interviews.',
  e7: 'Hands-on practice: planning and running user interviews.',
  e8: 'Hands-on practice: planning and running user interviews.',
};
const pct = (h: number) => `${((h - FROM) / (TO - FROM)) * 100}%`;

export default function Schedule() {
  const [selected, setSelected] = useState('e2');
  const [today] = useState(11);
  /** Short summary shown on hover / focus; fixed-position so the scroll area never clips it */
  const [tip, setTip] = useState<{ ev: Ev; x: number; y: number } | null>(null);
  const showTip = (ev: Ev) => (e: MouseEvent<HTMLElement> | FocusEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setTip({ ev, x: r.left + r.width / 2, y: r.top });
  };
  return (
    <AppShell title="Schedule" breadcrumb={[{ label: 'Home', to: '/' }, { label: 'Schedule' }]}>
      <DemoRegion id="schedule.grid" skeletonKind="schedule" group="Schedule" label="Week schedule" errorTitle="We couldn’t load your schedule" empty={<Card className="schedule"><EmptyState illustration="empty" icon={<CalendarX2 />} title="Nothing scheduled this week" description="Live sessions, workshops and exams you plan will show up here." /></Card>}>
      <Card className="schedule" aria-label="Week schedule">
        {EVENTS.length === 0 ? (
          <EmptyState illustration="empty" icon={<CalendarX2 />} title="Nothing scheduled this week" description="Live sessions, workshops and exams you plan will show up here." />
        ) : (
          <div className="schedule__scroll">
            <div className="schedule__grid" role="grid" aria-label="Sessions by day and time">
              <div className="schedule__row schedule__row--head" role="row">
                <span className="schedule__day" />
                <div className="schedule__track" role="presentation">
                  {HOURS.map((h) => (
                    <span key={h} className={h === NOW ? 'schedule__hour schedule__hour--now' : 'schedule__hour'} style={{ left: pct(h) }}>{`${h}:00`}</span>
                  ))}
                  {HOURS.slice(0, -1).map((h) => <span key={`t${h}`} className="schedule__tick" style={{ left: pct(h + 0.5) }} aria-hidden />)}
                </div>
              </div>
              {DAYS.map((d) => (
                <div className="schedule__row" role="row" key={d.n}>
                  <span className={d.n === today ? 'schedule__day schedule__day--today' : 'schedule__day'} role="rowheader">
                    <strong>{d.n}</strong>
                    <span>{d.label}</span>
                  </span>
                  <div className="schedule__track" role="presentation">
                    {EVENTS.filter((e) => e.day === d.n).map((e) => (
                      <button
                        key={e.id}
                        type="button"
                        role="gridcell"
                        aria-pressed={selected === e.id}
                        className={`schedule__event schedule__event--${e.tone}${e.title.startsWith('Workshop') ? ' schedule__event--wide-sub' : ''}${selected === e.id ? ' schedule__event--selected' : ''}`}
                        style={{ left: pct(e.start), width: `calc(${pct(e.end)} - ${pct(e.start)})` }}
                        onClick={() => setSelected(e.id)}
                        onMouseEnter={showTip(e)}
                        onMouseLeave={() => setTip(null)}
                        onFocus={showTip(e)}
                        onBlur={() => setTip(null)}
                        aria-describedby={tip?.ev.id === e.id ? 'schedule-tip' : undefined}
                      >
                        <span className="schedule__bar" aria-hidden />
                        <span className="schedule__text">
                          <strong>{e.title}</strong>
                          {e.sub && <span>{e.sub}</span>}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>
      {tip && (
        <div id="schedule-tip" role="tooltip" className="schedule__tip" style={{ left: tip.x, top: tip.y }}>
          <strong>{tip.ev.sub ?? tip.ev.title}</strong>
          <span>{tip.ev.title} · {DAYS.find((d) => d.n === tip.ev.day)?.label} {tip.ev.day} · {hhmm(tip.ev.start)}–{hhmm(tip.ev.end)}</span>
          <span>{TOPIC[tip.ev.id]}</span>
        </div>
      )}
      </DemoRegion>
    </AppShell>
  );
}
