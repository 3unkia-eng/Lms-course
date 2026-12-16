import { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { Card } from '../../components/core';
import { COURSE_STATS } from '../../data/mock';
import './EarningsCharts.css';

/**
 * Earnings charts (Figma Earnings 2074:38570): Daily earnings area chart with a day tooltip and the
 * Revenue breakdown donut with share callouts. One use only, so they live in features/.
 */
const DAILY = [22, 58, 58, 58, 22, 22, 22, 40, 58, 60, 95, 95, 95, 95, 95, 95, 95, 130, 130, 130, 95, 95, 95, 58, 58, 58, 22, 22, 22, 58, 95];
const TICKS = [150, 120, 90, 60, 30, 0];
const DAY_LABELS = Array.from({ length: 16 }, (_, i) => 1 + i * 2);
const W = 460;
const H = 250;
const MAX = 150;

function smooth(points: [number, number][]) {
  let d = `M${points[0][0].toFixed(1)} ${points[0][1].toFixed(1)}`;
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1];
    const [x1, y1] = points[i];
    const mx = (x0 + x1) / 2;
    d += ` C${mx.toFixed(1)} ${y0.toFixed(1)} ${mx.toFixed(1)} ${y1.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  }
  return d;
}

export function DailyEarnings() {
  const [active, setActive] = useState(19);
  const x = (i: number) => (i / (DAILY.length - 1)) * W;
  const y = (v: number) => H - (v / MAX) * H;
  const pts = DAILY.map((v, i) => [x(i), y(v)] as [number, number]);
  const line = smooth(pts);
  const area = `${line} L${W} ${H} L0 ${H} Z`;
  const i = active - 1;
  const left = `${(x(i) / W) * 100}%`;
  return (
    <Card title="Earnings" description="Daily earnings · December 2026" className="earn-chart" headingLevel={2}>
      <figure className="earn-area" aria-label="Daily earnings, December 2026">
        <ol className="earn-area__axis" aria-hidden>{TICKS.map((t) => <li key={t}>${t}</li>)}</ol>
        <div className="earn-area__plot">
          <div className="earn-area__canvas" onMouseLeave={() => setActive(19)}>
            <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden focusable="false">
              <defs>
                <linearGradient id="earn-fade" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" className="earn-area__fade-top" />
                  <stop offset="1" className="earn-area__fade-bottom" />
                </linearGradient>
              </defs>
              {TICKS.map((t) => <line key={t} className="earn-area__grid" x1="0" x2={W} y1={y(t)} y2={y(t)} vectorEffect="non-scaling-stroke" />)}
              <path className="earn-area__fill" d={area} />
              <path className="earn-area__line" d={line} vectorEffect="non-scaling-stroke" />
            </svg>
            <span className="earn-area__band" style={{ left }} aria-hidden />
            <span className="earn-area__point" style={{ left, top: `${(y(DAILY[i]) / H) * 100}%` }} aria-hidden />
            <span className="earn-area__tip" style={{ left, top: `${(y(DAILY[i]) / H) * 100}%` }} role="status">${DAILY[i]}</span>
          </div>
          <ol className="earn-area__days">
            {DAY_LABELS.map((d) => (
              <li key={d}>
                <button type="button" className={d === active ? 'is-active' : undefined} aria-label={`December ${d}: $${DAILY[d - 1]}`} aria-pressed={d === active} onClick={() => setActive(d)}>{d}</button>
              </li>
            ))}
          </ol>
        </div>
      </figure>
    </Card>
  );
}

const TOTAL = COURSE_STATS.reduce((s, c) => s + c.revenue, 0);
const SHADES = ['var(--colors-amber-300)', 'var(--colors-amber-400)', 'var(--colors-amber-600)', 'var(--colors-amber-800)'];
const R_OUT = 100;
const R_IN = 38;
const GAP = 0.05;

function arc(a0: number, a1: number) {
  const p = (r: number, a: number) => `${(110 + r * Math.sin(a)).toFixed(2)} ${(110 - r * Math.cos(a)).toFixed(2)}`;
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return `M${p(R_OUT, a0)} A${R_OUT} ${R_OUT} 0 ${large} 1 ${p(R_OUT, a1)} L${p(R_IN, a1)} A${R_IN} ${R_IN} 0 ${large} 0 ${p(R_IN, a0)} Z`;
}

export function RevenueBreakdown() {
  let angle = 0;
  const parts = COURSE_STATS.map((c, i) => {
    const share = c.revenue / TOTAL;
    const a0 = angle + GAP / 2;
    const a1 = angle + share * Math.PI * 2 - GAP / 2;
    angle += share * Math.PI * 2;
    return { c, i, share, d: arc(a0, a1) };
  });
  return (
    <Card
      title="Revenue breakdown"
      description={`By course · $${TOTAL.toLocaleString('en-US')} in total`}
      headerAside={<ChevronRight className="revenue__chevron" aria-hidden />}
      className="earn-chart"
      headingLevel={2}
    >
      <div className="revenue">
        <div className="revenue__donut">
          <svg viewBox="0 0 220 220" role="img" aria-label="Revenue share by course">
            {parts.map((p) => <path key={p.c.course} d={p.d} fill={SHADES[p.i]} />)}
          </svg>
          {parts.map((p) => (
            <span key={p.c.course} className={`revenue__callout revenue__callout--${p.i}`}>
              <strong>{Math.round(p.share * 100)}%</strong>
              <span>{p.c.course}</span>
            </span>
          ))}
        </div>
        <ul className="revenue__legend">
          {parts.map((p) => (
            <li key={p.c.course}><span className="revenue__dot" style={{ background: SHADES[p.i] }} aria-hidden />{p.c.course}</li>
          ))}
        </ul>
      </div>
    </Card>
  );
}
