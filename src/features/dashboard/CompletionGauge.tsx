import { Button, Card } from '../../components/core';
import { useNavigate } from 'react-router-dom';
import { useInView } from '../../lib/useInView';
import './CompletionGauge.css';

/**
 * Course completion (Figma Dashboard v2 1010:12748, Card/Course completion): segmented semi-circle Gauge
 * (Figma Gauge rebuilt 2026-12-01: 37 segments every 5°, Segment length 24 × width 4, radius full),
 * value 3xl + caption under it, "Show details" small outlined neutral Button.
 * Track segments use Gauge/track/background, the first `value`% use Gauge/indicator/background.
 * Note: in Figma the Indicator mask is empty, so the 72% fill does not render there; code draws it.
 */
const SEGMENTS = 37;
// Figma Arc 280 × 144: centre (140, 142), segments from radius 114 to 138 (Segment length 24).
const R_IN = 114;
const R_OUT = 138;

export function CompletionGauge({ value = 72, target = 80, hideDetails = false }: { value?: number; target?: number; hideDetails?: boolean }) {
  const [ref, inView] = useInView<HTMLElement>();
  const navigate = useNavigate();
  const filled = Math.round((value / 100) * (SEGMENTS - 1)) + 1;
  return (
    <Card title="Course completion" className="completion-gauge" headingLevel={2}>
      <figure ref={ref} className={`seg-gauge${inView ? ' is-visible' : ''}`} role="img" aria-label={`Average course completion: ${value}%, ${value >= target ? 'above' : 'on track for'} the ${target}% target`}>
        <svg className="seg-gauge__arc" viewBox="0 0 280 144" aria-hidden focusable="false">
          {Array.from({ length: SEGMENTS }, (_, i) => {
            const a = Math.PI - (i * Math.PI) / (SEGMENTS - 1);
            const cx = 140; const cy = 142;
            const x1 = cx + Math.cos(a) * R_IN; const y1 = cy - Math.sin(a) * R_IN;
            const x2 = cx + Math.cos(a) * R_OUT; const y2 = cy - Math.sin(a) * R_OUT;
            return (
              <line
                key={i}
                x1={x1.toFixed(2)} y1={y1.toFixed(2)} x2={x2.toFixed(2)} y2={y2.toFixed(2)}
                className={i < filled ? 'seg-gauge__segment seg-gauge__segment--on' : 'seg-gauge__segment'}
                style={{ transitionDelay: `calc(var(--motion-delay-chart) + (var(--motion-duration-chart) - var(--motion-duration-base)) * ${i} / ${Math.max(filled - 1, 1)})` }}
              />
            );
          })}
        </svg>
        <figcaption className="seg-gauge__label" aria-hidden>
          <span className="seg-gauge__value">{value}%</span>
          <span className="seg-gauge__caption">On track for {target}% target</span>
        </figcaption>
      </figure>
      {!hideDetails && <Button size="sm" appearance="outlined" intent="neutral" onClick={() => navigate('/analytics')}>
        Show details
      </Button>}
    </Card>
  );
}
