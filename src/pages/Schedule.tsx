import { useState, type FocusEvent, type MouseEvent } from 'react';
import { CalendarX2 } from 'lucide-react';
import { AppShell, PageHeader } from '../components/composite';
import { Button, Card, EmptyState, IconButton } from '../components/core';
import { Tabs } from '../components/core/Tab/Tabs';
import { Calendar, ChevronLeft, ChevronRight, Clock, Users } from '../components/icons';
import { Stat } from './Dashboard';
import './Schedule.css';
import { DemoRegion } from '../features/demo/DemoRegion';

/**
 * Schedule (Figma "Schedule" 1676:12617): a week timeline. One row per day, a time axis on top
 * (10:00–17:00, current hour highlighted), events placed by start and end time with a coloured type bar.
 */
type Kind = 'exam' | 'lecture' | 'workshop';
interface Ev { id: string; x: number; w: number; day: number; kind: Kind; title: string; sub?: string; start: number; end: number; tone: 'warning' | 'error' | 'success' }

const DAYS: { n: number; label: string }[] = [
  { n: 10, label: 'Sat' }, { n: 11, label: 'Sun' }, { n: 12, label: 'Mon' }, { n: 13, label: 'Tue' }, { n: 14, label: 'Wed' }, { n: 15, label: 'Thu' }, { n: 16, label: 'Fri' },
];
const EVENTS: Ev[] = [
  { id: 'e1', x: 138, w: 206, day: 10, kind: 'exam', title: 'Exam', sub: 'Portfolio review · Cohort 3', start: 11, end: 12.6, tone: 'warning' },
  { id: 'e2', x: 534, w: 298, day: 11, kind: 'lecture', title: 'Lecture', sub: 'UX design', start: 13.5, end: 15.8, tone: 'warning' },
  { id: 'e3', x: 394, w: 168, day: 12, kind: 'lecture', title: 'Lecture', sub: 'UX design', start: 12.5, end: 13.8, tone: 'error' },
  { id: 'e4', x: 922, w: 158, day: 12, kind: 'lecture', title: 'Lecture', sub: 'UX design', start: 16, end: 17.5, tone: 'warning' },
  { id: 'e5', x: 393, w: 299, day: 13, kind: 'workshop', title: 'Workshop', sub: 'UX Research Basics', start: 12.4, end: 14.7, tone: 'success' },
  { id: 'e6', x: 147, w: 299, day: 14, kind: 'workshop', title: 'Workshop', sub: 'UX Research Basics', start: 10.9, end: 13.2, tone: 'warning' },
  { id: 'e7', x: 675, w: 299, day: 15, kind: 'workshop', title: 'Workshop', sub: 'UX Research Basics', start: 14.5, end: 16.8, tone: 'error' },
  { id: 'e8', x: 272, w: 299, day: 16, kind: 'workshop', title: 'Workshop', sub: 'UX Research Basics', start: 10.8, end: 13, tone: 'success' },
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
/** Mon-first cells for the month grid: leading blanks, then the days */
const monthCells = (offset: number) => {
  const first = new Date(2025, 10 + offset, 1);
  const days = new Date(2025, 10 + offset + 1, 0).getDate();
  const lead = (first.getDay() + 6) % 7;
  return [...Array.from({ length: lead }, () => ({ day: 0 })), ...Array.from({ length: days }, (_, i) => ({ day: i + 1 }))];
};
/** Figma 1676:12617 geometry: the track is 1080 wide; hour labels, half-hour ticks and events sit at fixed x */
const TRACK = 1080;
const HOUR_X: Record<number, number> = { 10: 86.5, 11: 215.5, 12: 344, 13: 474, 14: 604.8, 15: 734.9, 16: 864.9, 17: 994.5 };
const TICK_X = [151.8, 279.4, 408.9, 539.5, 670.1, 799.6, 930.2];
const px = (x: number) => `${(x / TRACK) * 100}%`;

type View = 'week' | 'month' | 'list';
const VIEWS = [{ value: 'week' as View, label: 'Week' }, { value: 'month' as View, label: 'Month' }, { value: 'list' as View, label: 'List' }];
const BASE = new Date(2025, 10, 10); // Figma week: Nov 10 – 16, 2025
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const rangeLabel = (offset: number) => {
  const a = new Date(BASE); a.setDate(a.getDate() + offset * 7);
  const b = new Date(a); b.setDate(b.getDate() + 6);
  return a.getMonth() === b.getMonth() ? `${MON[a.getMonth()]} ${a.getDate()} – ${b.getDate()}, ${b.getFullYear()}` : `${MON[a.getMonth()]} ${a.getDate()} – ${MON[b.getMonth()]} ${b.getDate()}, ${b.getFullYear()}`;
};
const monthLabel = (offset: number) => { const d = new Date(2025, 10 + offset, 1); return `${MONTH_NAMES[d.getMonth()]} ${d.getFullYear()}`; };

export default function Schedule() {
  const [selected, setSelected] = useState('e2');
  const [view, setView] = useState<View>('week');
  /** Weeks (Week and List) or months (Month) away from the current one */
  const [offset, setOffset] = useState(0);
  const changeView = (v: View) => { setView(v); setOffset(0); };
  const hasEvents = offset === 0 && EVENTS.length > 0;
  const label = view === 'month' ? monthLabel(offset) : rangeLabel(offset);
  const period = view === 'month' ? 'month' : 'week';
  const [today] = useState(11);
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
        <div className="schedule-toolbar" role="group" aria-label="Schedule controls">
          <PageHeader heading="My Schedule" description="Your classes and upcoming sessions" />
          <Tabs<View> items={VIEWS} value={view} onChange={changeView} label="Schedule view" appearance="segmented" />
          <span className="schedule-toolbar__divider" aria-hidden />
          <Button appearance="outlined" intent="neutral" leadingIcon={<Calendar />} onClick={() => setOffset(0)}>Today</Button>
          <IconButton label={`Previous ${period}`} icon={<ChevronLeft />} onClick={() => setOffset((o) => o - 1)} />
          <span className="schedule-toolbar__range" aria-live="polite">{label}</span>
          <IconButton label={`Next ${period}`} icon={<ChevronRight />} onClick={() => setOffset((o) => o + 1)} />
        </div>
        <section className="stats-grid stats-grid--3" aria-label="Schedule summary">
          <Stat title="Total classes" icon={<Calendar />} value={hasEvents ? String(EVENTS.length) : '0'} trend={hasEvents ? '+12%' : undefined} caption={hasEvents ? `vs. last ${period}` : `Nothing this ${period}`} />
          <Stat title="Total students" icon={<Users />} value={hasEvents ? '24' : '0'} trend={hasEvents ? '+8%' : undefined} caption={hasEvents ? `vs. last ${period}` : `Nothing this ${period}`} />
          <Stat title="Teaching hours" icon={<Clock />} value={hasEvents ? '12h' : '0h'} trend={hasEvents ? '+5%' : undefined} caption={hasEvents ? `vs. last ${period}` : `Nothing this ${period}`} />
        </section>
      <Card className="schedule" aria-label={view === 'month' ? 'Month schedule' : view === 'list' ? 'Session list' : 'Week schedule'}>
        {!hasEvents && view !== 'month' ? (
          <EmptyState illustration="empty" icon={<CalendarX2 />} title="Nothing scheduled this week" description="Live sessions, workshops and exams you plan will show up here." />
        ) : view === 'month' ? (
          <div className="schedule-month" role="grid" aria-label={label}>
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => <span key={d} className="schedule-month__head" role="columnheader">{d}</span>)}
            {monthCells(offset).map((c, i) => (
              <div key={i} role="gridcell" className={c.day ? 'schedule-month__cell' : 'schedule-month__cell schedule-month__cell--empty'}>
                {c.day > 0 && <span className="schedule-month__num">{c.day}</span>}
                {c.day > 0 && offset === 0 && EVENTS.filter((e) => e.day === c.day).map((e) => (
                  <span key={e.id} className={`schedule-month__event schedule-month__event--${e.tone}`}>{e.title}</span>
                ))}
              </div>
            ))}
          </div>
        ) : view === 'list' ? (
          <ul className="schedule-list">
            {EVENTS.map((e) => (
              <li key={e.id} className="schedule-list__item">
                <span className="schedule-list__day"><strong>{e.day}</strong><span>{DAYS.find((d) => d.n === e.day)?.label}</span></span>
                <span className={`schedule-list__bar schedule-list__bar--${e.tone}`} aria-hidden />
                <span className="schedule-list__text"><strong>{e.title}</strong><span>{e.sub}</span></span>
                <span className="schedule-list__time">{hhmm(e.start)}–{hhmm(e.end)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="schedule__scroll">
            <div className="schedule__grid" role="grid" aria-label="Sessions by day and time">
              <div className="schedule__row schedule__row--head" role="row">
                <span className="schedule__day" />
                <div className="schedule__track" role="presentation">
                  {HOURS.map((h) => (
                    <span key={h} className={h === NOW ? 'schedule__hour schedule__hour--now' : 'schedule__hour'} style={{ left: px(HOUR_X[h]) }}>{`${h}:00`}</span>
                  ))}
                  {TICK_X.map((x) => <span key={`t${x}`} className="schedule__tick" style={{ left: px(x) }} aria-hidden />)}
                </div>
              </div>
              {DAYS.map((d) => (
                <div className={EVENTS.some((e) => e.day === d.n && e.kind === 'workshop') ? 'schedule__row schedule__row--tall' : 'schedule__row'} role="row" key={d.n}>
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
                        className={`schedule__event schedule__event--${e.tone}${e.kind === 'exam' ? ' schedule__event--exam' : ''}${e.title.startsWith('Workshop') ? ' schedule__event--wide-sub' : ''}${selected === e.id ? ' schedule__event--selected' : ''}`}
                        style={{ left: px(e.x), width: px(e.w) }}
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
          <span>{tip.ev.title} · {DAYS.find((d) => d.n === tip.ev.day)?.label} {tip.ev.day} · {hhmm(tip.ev.start)}–{hhmm(tip.ev.end)}</span>
          <span>{TOPIC[tip.ev.id]}</span>
        </div>
      )}
      </DemoRegion>
    </AppShell>
  );
}
