import { useState } from 'react';
import { Card, Input } from '../../components/core';
import { useInView } from '../../lib/useInView';
import './EnrollmentLine.css';

/**
 * Enrollment activity (Figma Dashboard v2 1010:12748, Card/Enrollment activity › Line chart):
 * Summary (1,124 + caption, Period select 168 wide) › Plot (Y axis 28 wide: 60/45/30/15/0,
 * Area canvas: 5 gridlines, area fill fading down, line on Line chart/line/width) › X axis (Nov 1 … Nov 26).
 * Daily values are read from the Figma line (30 points). Hover / focus shows the day value.
 * One use only, so it lives in features/.
 */
const DAYS = [22, 34, 27, 31, 12, 36, 39, 47, 30, 41, 24, 15, 40, 58, 43, 35, 44, 31, 25, 18, 33, 41, 37, 48, 43, 35, 21, 44, 46, 45];
const TICKS = [60, 45, 30, 15, 0];
const MAX = TICKS[0];
const LABEL_DAYS = [1, 6, 11, 16, 21, 26];
const RANGES = [
  { value: '30', label: 'This Year' },
  { value: '7', label: 'Last 7 days' },
];
// SVG user units of the plot (the SVG stretches to the card, strokes stay 2px via vector-effect)
const W = 664;
const H = 132;

/** `range` set by the page (Analytics period tabs) hides the card's own Time range select, so there is one control. */
export function EnrollmentLine({ range: fixed }: { range?: '7' | '30' } = {}) {
  const [picked, setRange] = useState('30');
  const range = fixed ?? picked;
  const data = DAYS.slice(-Number(range));
  const first = DAYS.length - data.length + 1;
  const [active, setActive] = useState<number | null>(null);
  const [ref, inView] = useInView<HTMLElement>();
  const x = (i: number) => (data.length === 1 ? 0 : (i / (data.length - 1)) * W);
  const y = (v: number) => H - (v / MAX) * H;
  const line = data.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');
  const area = `${line} L${W} ${H} L0 ${H} Z`;
  // Figma summary value for 30 days; the 7-day view sums the shown days.
  const total = range === '30' ? 1124 : data.reduce((s, v) => s + v, 0);

  return (
    <Card title="Enrollment activity" className="enrollment-line" headingLevel={2}>
      <div className="enrollment-line__summary">
        <div className="enrollment-line__total">
          <span className="enrollment-line__value">{total.toLocaleString('en-US')}</span>
          <span className="enrollment-line__caption">New enrollments · {range === '30' ? 'last 30 days' : 'last 7 days'}</span>
        </div>
        {!fixed && <Input label="Time range" hideLabel value={range} onChange={(v) => { setRange(v); setActive(null); }} options={RANGES} className="enrollment-line__range" />}
      </div>
      <figure ref={ref} className={`line-chart${inView ? ' is-visible' : ''}`} aria-label={`New enrollments per day, ${range === '30' ? 'last 30 days' : 'last 7 days'}`}>
        <ol className="line-chart__axis" aria-hidden>
          {TICKS.map((t) => <li key={t}>{t}</li>)}
        </ol>
        <div className="line-chart__area">
          <div className="line-chart__canvas" onMouseLeave={() => setActive(null)}>
            <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden focusable="false">
              <defs>
                <linearGradient id="line-chart-fade" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" className="line-chart__fade-top" />
                  <stop offset="1" className="line-chart__fade-bottom" />
                </linearGradient>
              </defs>
              {TICKS.map((t) => <line key={t} className="line-chart__grid" x1="0" x2={W} y1={y(t)} y2={y(t)} vectorEffect="non-scaling-stroke" />)}
              <g key={range} className="line-chart__draw">
                <path className="line-chart__fill" d={area} />
              <path className="line-chart__line" d={line} vectorEffect="non-scaling-stroke" />
              </g>
              {active !== null && <line className="line-chart__guide" x1={x(active)} x2={x(active)} y1="0" y2={H} vectorEffect="non-scaling-stroke" />}
            </svg>
            {active !== null && (
              <span className="line-chart__point" style={{ left: `${(x(active) / W) * 100}%`, top: `${(y(data[active]) / H) * 100}%` }} aria-hidden />
            )}
            {active !== null && (
              <span className="line-chart__tooltip" role="status" style={{ left: `${(x(active) / W) * 100}%`, top: `${(y(data[active]) / H) * 100}%` }}>
                Nov {first + active} · {data[active]}
              </span>
            )}
            <ol className="line-chart__hits">
              {data.map((v, i) => (
                <li key={i}>
                  <button
                    type="button"
                    aria-label={`Nov ${first + i}: ${v} new enrollments`}
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    onBlur={() => setActive(null)}
                  />
                </li>
              ))}
            </ol>
          </div>
          <ol className="line-chart__x" aria-hidden>
            {data.map((_, i) => {
              const day = first + i;
              const show = range === '30' ? LABEL_DAYS.includes(day) : true;
              // Mobile shows every other label so they never overlap (Figma mobile rule).
              const minor = (range === '30' ? LABEL_DAYS.indexOf(day) : i) % 2 === 1;
              return show ? <li key={day} className={minor ? 'line-chart__x-minor' : undefined} style={{ left: `${(x(i) / W) * 100}%` }}>Nov {day}</li> : null;
            })}
          </ol>
        </div>
      </figure>
    </Card>
  );
}
