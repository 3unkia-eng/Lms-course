import { Card } from '../../components/core';
import { Calendar } from '../../components/icons';
import './UpcomingSessions.css';

/**
 * Upcoming sessions (Figma Dashboard v2 1010:12748): rows of time,
 * a coloured bar, then the date (Calendar icon) above the session title.
 */
const UPCOMING = [
  { time: '08:00', date: 'Sat, Dec 8', title: 'Portfolio review · Cohort 3', tone: 'amber' },
  { time: '08:00', date: 'Wed, Dec 8', title: 'Workshop · UX Research Basics', tone: 'jade' },
  { time: '02:00', date: 'Tue, Dec 2', title: 'Live Q&A · Design Systems 101', tone: 'coral' },
] as const;

export function UpcomingSessions() {
  return (
    <Card title="Upcoming sessions" className="upcoming" headingLevel={2}>
      <ul className="upcoming__list">
        {UPCOMING.map((s) => (
          <li key={s.title} className="upcoming__row">
            <span className="upcoming__time">{s.time}</span>
            <span className={`upcoming__bar upcoming__bar--${s.tone}`} aria-hidden />
            <div className="upcoming__text">
              <span className="upcoming__meta"><Calendar aria-hidden />{s.date}</span>
              <span className="upcoming__title" title={s.title}>{s.title}</span>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
