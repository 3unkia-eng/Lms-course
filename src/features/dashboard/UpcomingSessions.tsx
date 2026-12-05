import { Card } from '../../components/core';
import { Calendar } from '../../components/icons';
import './UpcomingSessions.css';

/**
 * Upcoming sessions (Figma Dashboard v2 1010:12748, Card/Upcoming sessions): "Next 7 days", three
 * Session rows (Index box 32 on Stat card/icon background, title sm/semibold, Calendar icon + date meta).
 */
const UPCOMING = [
  { index: 2, title: 'Live Q&A · Design Systems 101', meta: 'Tue, Dec 2 · 6:00 pm · 45 min' },
  { index: 4, title: 'Workshop · UX Research Basics', meta: 'Thu, Dec 4 · 7:30 pm · 60 min' },
  { index: 6, title: 'Portfolio review · Cohort 3', meta: 'Sat, Dec 6 · 5:00 pm · 30 min' },
];

export function UpcomingSessions() {
  return (
    <Card title="Upcoming sessions" description="Next 7 days" className="upcoming" headingLevel={2}>
      <ul className="upcoming__list">
        {UPCOMING.map((s) => (
          <li key={s.title} className="upcoming__row">
            <span className="upcoming__index" aria-hidden>{s.index}</span>
            <div className="upcoming__text">
              <span className="upcoming__title" title={s.title}>{s.title}</span>
              <span className="upcoming__meta"><Calendar aria-hidden />{s.meta}</span>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
