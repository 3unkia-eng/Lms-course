import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { Button } from '../../components/core';
import type { TourStep } from './steps';

interface Box { top: number; left: number; width: number; height: number }

/** First match that is actually on screen (the New course button exists twice: header and mobile bar). */
function findTarget(selector: string): HTMLElement | null {
  const all = Array.from(document.querySelectorAll<HTMLElement>(selector));
  return all.find((el) => el.getClientRects().length > 0 && !el.closest('[data-demo-host]')) ?? null;
}

/** Coachmark: a dim layer with a hole around the target, and a card with step counter, Back / Next and a close button.
 *  The page underneath stays usable (the dim layer does not catch clicks). It hides while a dialog is open or the route differs. */
export function TourCoachmark({ step, index, total, onRoute, onBack, onNext, onClose, onResume }: {
  step: TourStep; index: number; total: number; onRoute: boolean;
  onBack: () => void; onNext: () => void; onClose: () => void; onResume: () => void;
}) {
  const [box, setBox] = useState<Box | null>(null);
  const [blocked, setBlocked] = useState(false);
  const [tall, setTall] = useState(false);
  const [placement, setPlacement] = useState<{ top: number; left: number } | null>(null);
  const card = useRef<HTMLDivElement>(null);

  // Bring the target into view when the step opens
  useEffect(() => {
    if (!onRoute) return;
    let tries = 0;
    const t = window.setInterval(() => {
      const el = findTarget(step.target);
      if (el || ++tries > 20) {
        window.clearInterval(t);
        if (el) {
          const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          const behavior = calm ? 'auto' : 'smooth';
          const r = el.getBoundingClientRect();
          if (r.height < window.innerHeight * 0.5) el.scrollIntoView({ behavior, block: 'center' });
          else {
            // Big section: its top goes just under the fixed Topbar and the sticky step tabs.
            const sticky = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--editor-sticky-top')) || 0;
            window.scrollBy({ top: r.top - sticky - 72, behavior }); // 72 ≈ sticky tabs; the same offset the editor's scroll-spy uses
          }
        }
      }
    }, 100);
    return () => window.clearInterval(t);
  }, [step, onRoute]);

  // Follow the target (scroll, resize, layout changes)
  useEffect(() => {
    if (!onRoute) { setBox(null); return; }
    let raf = 0;
    const tick = () => {
      setBlocked(!!document.querySelector('dialog[open]'));
      const el = findTarget(step.target);
      if (!el) setBox((b) => (b ? null : b));
      else {
        const r = el.getBoundingClientRect();
        const vh = window.innerHeight;
        const top = Math.max(r.top, 0);
        const bottom = Math.min(r.bottom, vh);
        const next = { top, left: r.left, width: r.width, height: Math.max(bottom - top, 0) };
        setTall(next.height > vh * 0.55);
        setBox((b) => (b && b.top === next.top && b.left === next.left && b.width === next.width && b.height === next.height ? b : next));
      }
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [step, onRoute]);

  // Place the card next to a small target: below it when there is room, otherwise above.
  useLayoutEffect(() => {
    const c = card.current;
    if (!c || !box || tall) { setPlacement(null); return; }
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const gap = parseFloat(getComputedStyle(c).getPropertyValue('--tour-gap')) || 0;
    const w = c.offsetWidth;
    const h = c.offsetHeight;
    const below = box.top + box.height + gap + h <= vh;
    const top = below ? box.top + box.height + gap : Math.max(box.top - gap - h, gap);
    const left = Math.min(Math.max(box.left + box.width / 2 - w / 2, gap), vw - w - gap);
    setPlacement((p) => (p && p.top === top && p.left === left ? p : { top, left }));
  }, [box, tall, index]);

  // The Demo button is moderator tooling: it stays out of the way while the tour runs.
  useEffect(() => {
    document.body.classList.add('tour-open');
    return () => document.body.classList.remove('tour-open');
  }, []);

  // Focus the card when a step opens (keyboard users land on Next); Esc closes the tour from inside it.
  useEffect(() => {
    if (onRoute && !blocked) card.current?.focus({ preventScroll: true });
  }, [index, onRoute, blocked]);

  if (!onRoute) {
    return createPortal(
      <div className="tour-paused" role="status">
        <span>Tour paused</span>
        <Button size="sm" onClick={onResume}>Resume</Button>
        <Button size="sm" appearance="ghost" intent="neutral" onClick={onClose}>End</Button>
      </div>,
      document.body,
    );
  }
  if (blocked) return null;

  const last = index === total - 1;
  const lowTarget = !!box && box.top > window.innerHeight / 2;
  return createPortal(
    <div className="tour">
      {box && <div className={tall ? 'tour__spot tour__spot--tall' : 'tour__spot'} style={{ top: box.top, left: box.left, width: box.width, height: box.height }} aria-hidden />}
      <div
        ref={card}
        className={`tour__card${tall ? ' tour__card--side' : ''}${lowTarget ? ' tour__card--top' : ''}`}
        role="dialog"
        aria-label={`Guided tour, step ${index + 1} of ${total}`}
        tabIndex={-1}
        style={placement && !tall ? { top: placement.top, left: placement.left } : undefined}
        onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } }}
      >
        <div className="tour__head">
          <span className="tour__count">Step {index + 1} of {total}</span>
          <button type="button" className="tour__close" aria-label="Close tour" onClick={onClose}><X aria-hidden /></button>
        </div>
        <h2 className="tour__title">{step.title}</h2>
        <p className="tour__body">{step.body}</p>
        <div className="tour__dots" aria-hidden>
          {Array.from({ length: total }, (_, i) => <span key={i} className={i === index ? 'is-on' : i < index ? 'is-past' : undefined} />)}
        </div>
        <div className="tour__actions">
          <Button size="sm" appearance="ghost" intent="neutral" onClick={onClose}>Skip tour</Button>
          <span className="tour__nav">
            {index > 0 && <Button size="sm" appearance="outlined" intent="neutral" onClick={onBack}>Back</Button>}
            <Button size="sm" onClick={onNext}>{last ? 'Finish' : 'Next'}</Button>
          </span>
        </div>
      </div>
    </div>,
    document.body,
  );
}
