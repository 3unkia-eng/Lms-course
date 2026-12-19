import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { cx } from '../../../lib/cx';
import './Tab.css';

/**
 * Tab (Core · Figma 247:1859) and a Tabs group. Arrow keys move between
 * tabs (WAI-ARIA tabs pattern, automatic activation).
 */
export interface TabItem<T extends string> { value: T; label: string; count?: number }

export interface TabsProps<T extends string> {
  items: TabItem<T>[];
  value: T;
  onChange: (value: T) => void;
  label: string;
  panelId?: string;
  /** 'text' = pill on the active tab; 'plain' = label only; 'segmented' = Figma TabsList: one bordered control, the selected tab filled */
  appearance?: 'text' | 'segmented' | 'plain';
}

export function Tabs<T extends string>({ items, value, onChange, label, panelId, appearance = 'text' }: TabsProps<T>) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const listRef = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  // Sliding indicator: one element glides under the active tab instead of each tab flipping its own background
  const [bar, setBar] = useState<{ x: number; w: number } | null>(null);
  useLayoutEffect(() => {
    const measure = () => {
      const el = refs.current[items.findIndex((i) => i.value === value)];
      if (el) setBar({ x: el.offsetLeft, w: el.offsetWidth });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [items, value, appearance]);
  // Soft cross-fade of the panel this tab list controls (skipped on first render and with reduced motion)
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const panel = panelId ? document.getElementById(panelId) : null;
    if (!panel || typeof panel.animate !== 'function') return;
    const ms = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--motion-duration-base')) || 0;
    if (!ms) return;
    panel.animate([{ opacity: 0, transform: 'translateY(var(--spacing-1))' }, { opacity: 1, transform: 'none' }], { duration: ms * 1.5, easing: 'cubic-bezier(0.2, 0, 0, 1)' });
  }, [value, panelId]);
  const onKey = (e: KeyboardEvent, index: number) => {
    const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = (index + dir + items.length) % items.length;
    refs.current[next]?.focus();
    onChange(items[next].value);
  };
  return (
    <div ref={listRef} className={cx('lms-tabs', appearance === 'segmented' && 'lms-tabs--segmented', appearance === 'plain' && 'lms-tabs--plain')} role="tablist" aria-label={label}>
      {bar && <span className="lms-tabs__indicator" aria-hidden style={{ transform: `translateX(${bar.x}px)`, width: bar.w }} />}
      {items.map((item, i) => {
        const active = item.value === value;
        return (
          <button
            key={item.value}
            ref={(el) => { refs.current[i] = el; }}
            type="button"
            role="tab"
            id={`tab-${item.value}`}
            aria-selected={active}
            aria-controls={panelId}
            tabIndex={active ? 0 : -1}
            className={cx('lms-tab', active && 'lms-tab--active')}
            onClick={() => onChange(item.value)}
            onKeyDown={(e) => onKey(e, i)}
          >
            {item.label}
            {item.count !== undefined && ` (${item.count})`}
          </button>
        );
      })}
    </div>
  );
}
