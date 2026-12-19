import { useState, type FocusEvent, type MouseEvent } from 'react';
import { CalendarX2 } from 'lucide-react';
import { AppShell, PageHeader } from '../components/composite';
import { Card, EmptyState, Input } from '../components/core';
import './Schedule.css';
import { DemoRegion } from '../features/demo/DemoRegion';

/**
 * Schedule (Figma "Schedule" 1676:12617): a week timeline. One row per day, a time axis on top
 * (10:00–17:00, current hour highlighted), events placed by start and end time with a coloured type bar.
 */
type Kind = 'exam' | 'lecture' | 'workshop';
interface Ev { id: string; x: number; w: number; day: number; kind: Kind; title: string; sub?: string; start: number; end: number; tone: 'warning' | 'error' | 'success' }

const LABELS = ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const weekDays = (first: number) => LABELS.map((label, i) => ({ n: first + i, label }));
const HOURS = [10, 11, 12, 13, 14, 15, 16, 17];
const HOUR_W = 129.7; // Figma spacing between hour labels
const TOPICS = {
  exam: 'Review of each student’s portfolio with written feedback.',
  lecture: 'Introduction to UX design: goals, users and the design process.',
  workshop: 'Hands-on practice: planning and running user interviews.',
} as const;
const TONE: Record<Kind, Ev['tone']> = { exam: 'warning', lecture: 'warning', workshop: 'success' };
/** Event placed by its start and end hour (x = hour label edge + offset, as in the Figma timeline) */
const ev = (id: string, day: number, kind: Kind, sub: string, start: number, end: number, tone: Ev['tone'] = TONE[kind]): Ev => ({
  id, day, kind, tone, sub, start, end, title: kind === 'exam' ? 'Exam' : kind === 'lecture' ? 'Lecture' : 'Workshop',
  x: Math.round(64 + (start - 10) * HOUR_W), w: Math.min(Math.round((end - start) * HOUR_W), 1080 - Math.round(64 + (start - 10) * HOUR_W)),
});
interface Week { days: { n: number; label: string }[]; events: Ev[]; /** Current day and hour, only in the running week */ today?: number; now?: number }
const WEEKS: Record<string, Week> = {
  this: {
    days: weekDays(10), today: 11, now: 14,
    events: [
      { id: 'e1', x: 138, w: 206, day: 10, kind: 'exam', title: 'Exam', sub: 'Portfolio review · Cohort 3', start: 11, end: 12.6, tone: 'warning' },
      { id: 'e2', x: 534, w: 298, day: 11, kind: 'lecture', title: 'Lecture', sub: 'UX design', start: 13.5, end: 15.8, tone: 'warning' },
      { id: 'e3', x: 394, w: 168, day: 12, kind: 'lecture', title: 'Lecture', sub: 'UX design', start: 12.5, end: 13.8, tone: 'error' },
      { id: 'e4', x: 922, w: 158, day: 12, kind: 'lecture', title: 'Lecture', sub: 'UX design', start: 16, end: 17.5, tone: 'warning' },
      { id: 'e5', x: 393, w: 299, day: 13, kind: 'workshop', title: 'Workshop', sub: 'UX Research Basics', start: 12.4, end: 14.7, tone: 'success' },
      { id: 'e6', x: 147, w: 299, day: 14, kind: 'workshop', title: 'Workshop', sub: 'UX Research Basics', start: 10.9, end: 13.2, tone: 'warning' },
      { id: 'e7', x: 675, w: 299, day: 15, kind: 'workshop', title: 'Workshop', sub: 'UX Research Basics', start: 14.5, end: 16.8, tone: 'error' },
      { id: 'e8', x: 272, w: 299, day: 16, kind: 'workshop', title: 'Workshop', sub: 'UX Research Basics', start: 10.8, end: 13, tone: 'success' },
    ],
  },
  last: {
    days: weekDays(3),
    events: [
      ev('l1', 3, 'lecture', 'Design foundations', 10, 11.5),
      ev('l2', 4, 'workshop', 'Wireframing', 13, 15.3),
      ev('l3', 5, 'lecture', 'Design foundations', 11, 12.3, 'error'),
      ev('l4', 6, 'exam', 'Quiz review · Cohort 2', 14, 15.6),
      ev('l5', 8, 'workshop', 'Wireframing', 11.5, 13.8, 'warning'),
    ],
  },
  next: {
    days: weekDays(17),
    events: [
      ev('n1', 17, 'lecture', 'Design systems', 12, 14),
      ev('n2', 18, 'workshop', 'Prototyping basics', 10.5, 12.8),
      ev('n3', 19, 'lecture', 'Design systems', 15, 16.5, 'error'),
      ev('n4', 20, 'exam', 'Final portfolio · Cohort 3', 11, 12.6),
      ev('n5', 21, 'workshop', 'Prototyping basics', 13.5, 15.8, 'warning'),
      ev('n6', 22, 'workshop', 'Usability testing', 10.5, 12.8, 'success'),
    ],
  },
};
const hhmm = (h: number) => `${Math.floor(h)}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`;
/** Figma 1676:12617 geometry: the track is 1080 wide; hour labels, half-hour ticks and events sit at fixed x */
const TRACK = 1080;
const HOUR_X: Record<number, number> = { 10: 86.5, 11: 215.5, 12: 344, 13: 474, 14: 604.8, 15: 734.9, 16: 864.9, 17: 994.5 };
const TICK_X = [151.8, 279.4, 408.9, 539.5, 670.1, 799.6, 930.2];
const px = (x: number) => `${(x / TRACK) * 100}%`;

const RANGES = [{ value: 'this', label: 'This week' }, { value: 'last', label: 'Last week' }, { value: 'next', label: 'Next week' }];

export default function Schedule() {
  const [range, setRange] = useState('this');
  const week = WEEKS[range];
  const [picked, setPicked] = useState<string | null>(null);
  /** The picked session if it is in this week; the running week starts with the Sun lecture selected, the others with the first session */
  const selected = week.events.some((e) => e.id === picked) ? picked : range === 'this' ? 'e2' : week.events[0]?.id;
  const hasEvents = week.events.length > 0;
  const { days, events, today, now } = week;
  /** Short summary shown on hover / focus; fixed-position so the scroll area never clips it */
  const [tip, setTip] = useState<{ ev: Ev; x: number; y: number } | null>(null);
  const showTip = (ev: Ev) => (e: MouseEvent<HTMLElement> | FocusEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setTip({ ev, x: r.left + r.width / 2, y: r.top });
  };
  return (
    <AppShell title="Schedule" breadcrumb={[{ label: 'Home', to: '/' }, { label: 'Schedule' }]}>
      <DemoRegion id="schedule.grid" skeletonKind="schedule" group="Schedule" label="Schedule" errorTitle="We couldn’t load your schedule" empty={<Card className="schedule"><EmptyState illustration="empty" icon={<CalendarX2 />} title="Nothing scheduled this week" description="Live sessions, workshops and exams you plan will show up here." /></Card>}>
      <div className="schedule-page">
        {/* Figma Schedule 1676:12617: controls on the right (no title or icon on the left), then 3 Stat cards, then the timeline */}
        <div className="schedule-toolbar">
          <PageHeader heading="My Schedule" description="Your classes and upcoming sessions" />
          <Input label="Week" hideLabel value={range} onChange={(v) => { setRange(v); setPicked(null); setTip(null); }} options={RANGES} className="schedule-toolbar__range-select" />
        </div>
      <Card className="schedule" aria-label="Week schedule">
        {!hasEvents ? (
          <EmptyState illustration="empty" icon={<CalendarX2 />} title="Nothing scheduled this week" description="Live sessions, workshops and exams you plan will show up here." />
        ) : (
          <div className="schedule__scroll">
            <div className="schedule__grid" role="grid" aria-label="Sessions by day and time">
              <div className="schedule__row schedule__row--head" role="row">
                <span className="schedule__day" />
                <div className="schedule__track" role="presentation">
                  {HOURS.map((h) => (
                    <span key={h} className={h === now ? 'schedule__hour schedule__hour--now' : 'schedule__hour'} style={{ left: px(HOUR_X[h]) }}>{`${h}:00`}</span>
                  ))}
                  {TICK_X.map((x) => <span key={`t${x}`} className="schedule__tick" style={{ left: px(x) }} aria-hidden />)}
                </div>
              </div>
              {days.map((d) => (
                <div className={events.some((e) => e.day === d.n && e.kind === 'workshop') ? 'schedule__row schedule__row--tall' : 'schedule__row'} role="row" key={d.n}>
                  <span className={d.n === today ? 'schedule__day schedule__day--today' : 'schedule__day'} role="rowheader">
                    <strong>{d.n}</strong>
                    <span>{d.label}</span>
                  </span>
                  <div className="schedule__track" role="presentation">
                    {events.filter((e) => e.day === d.n).map((e) => (
                      <button
                        key={e.id}
                        type="button"
                        role="gridcell"
                        aria-pressed={selected === e.id}
                        className={`schedule__event schedule__event--${e.tone}${e.kind === 'exam' ? ' schedule__event--exam' : ''}${e.title.startsWith('Workshop') ? ' schedule__event--wide-sub' : ''}${selected === e.id ? ' schedule__event--selected' : ''}`}
                        style={{ left: px(e.x), width: px(e.w) }}
                        onClick={() => setPicked(e.id)}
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
              <ul className="schedule__legend" aria-label="Session types">
                <li><span className="schedule__dot schedule__dot--error" aria-hidden />Lecture</li>
                <li><span className="schedule__dot schedule__dot--warning" aria-hidden />Workshop</li>
                <li><span className="schedule__dot schedule__dot--success" aria-hidden />Exam</li>
              </ul>
            </div>
          </div>
        )}
      </Card>
      </div>
      {tip && (
        <div id="schedule-tip" role="tooltip" className="schedule__tip" style={{ left: tip.x, top: tip.y }}>
          <strong>{tip.ev.sub ?? tip.ev.title}</strong>
          <span>{tip.ev.title} · {days.find((d) => d.n === tip.ev.day)?.label} {tip.ev.day} · {hhmm(tip.ev.start)}–{hhmm(tip.ev.end)}</span>
          <span>{TOPICS[tip.ev.kind]}</span>
        </div>
      )}
      </DemoRegion>
    </AppShell>
  );
}
