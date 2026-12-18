import { forwardRef, useEffect, useId, useImperativeHandle, useRef, useState, type KeyboardEvent } from 'react';
import { ChevronLeft, ChevronRight } from '../../icons';
import { cx } from '../../../lib/cx';
import { usePresence } from '../../../lib/usePresence';
import './DatePicker.css';

/**
 * DatePicker: custom month grid so the date field looks the same in every browser (no native <input type="date">).
 * Value is `YYYY-MM-DD`. Days before `min` are disabled. Keyboard: arrows move by day/week, Enter picks, Esc closes.
 */
export interface DatePickerProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  min?: string;
  placeholder?: string;
  disabled?: boolean;
  invalid?: boolean;
  describedBy?: string;
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const pad = (n: number) => String(n).padStart(2, '0');
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = (v: string) => { const [y, m, d] = v.split('-').map(Number); return y && m && d ? new Date(y, m - 1, d) : null; };
const label = (v: string) => { const d = parse(v); return d ? `${WEEKDAYS[(d.getDay() + 6) % 7]}, ${MONTHS[d.getMonth()].slice(0, 3)} ${d.getDate()}, ${d.getFullYear()}` : ''; };

export const DatePicker = forwardRef<HTMLButtonElement, DatePickerProps>(function DatePicker(
  { id, value, onChange, min, placeholder = 'Select date', disabled, invalid, describedBy },
  ref,
) {
  const btn = useRef<HTMLButtonElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const listId = useId();
  useImperativeHandle(ref, () => btn.current as HTMLButtonElement);
  const [open, setOpen] = useState(false);
  const { mounted, state } = usePresence(open);
  const selected = parse(value);
  const [focusDay, setFocusDay] = useState<Date>(() => selected ?? (min ? parse(min) : null) ?? new Date());
  const [view, setView] = useState(() => new Date(focusDay.getFullYear(), focusDay.getMonth(), 1));
  const minDate = min ? parse(min) : null;
  const todayIso = iso(new Date());

  const show = () => {
    if (disabled) return;
    const start = parse(value) ?? (minDate && minDate > new Date() ? minDate : new Date());
    setFocusDay(start);
    setView(new Date(start.getFullYear(), start.getMonth(), 1));
    setOpen(true);
  };
  const close = (focus = true) => { setOpen(false); if (focus) btn.current?.focus(); };
  const isDisabled = (d: Date) => !!minDate && iso(d) < iso(minDate);
  const pick = (d: Date) => { if (isDisabled(d)) return; onChange(iso(d)); close(); };
  const move = (days: number) => {
    const next = new Date(focusDay.getFullYear(), focusDay.getMonth(), focusDay.getDate() + days);
    setFocusDay(next);
    setView(new Date(next.getFullYear(), next.getMonth(), 1));
  };
  const shiftMonth = (n: number) => setView((v) => new Date(v.getFullYear(), v.getMonth() + n, 1));

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);
  useEffect(() => { if (open) grid.current?.focus({ preventScroll: true }); }, [open]);

  const onGridKey = (e: KeyboardEvent) => {
    const map: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    if (e.key in map) { e.preventDefault(); move(map[e.key]); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(focusDay); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
    else if (e.key === 'Tab') setOpen(false);
    else if (e.key === 'PageDown') { e.preventDefault(); shiftMonth(1); }
    else if (e.key === 'PageUp') { e.preventDefault(); shiftMonth(-1); }
  };

  // Weeks start on Monday
  const first = new Date(view.getFullYear(), view.getMonth(), 1);
  const lead = (first.getDay() + 6) % 7;
  const days = Array.from({ length: 42 }, (_, i) => new Date(view.getFullYear(), view.getMonth(), 1 - lead + i));

  return (
    <div ref={root} className="lms-datepicker">
      <button
        ref={btn}
        id={id}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={listId}
        aria-describedby={describedBy}
        aria-invalid={invalid || undefined}
        disabled={disabled}
        className={cx('lms-input__control', 'lms-datepicker__button', !value && 'lms-datepicker__button--placeholder')}
        onClick={() => (open ? close(false) : show())}
        onKeyDown={(e) => { if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); show(); } }}
      >
        {value ? label(value) : placeholder}
      </button>
      {mounted && (
        <div id={listId} role="dialog" aria-label="Choose a date" data-state={state} className="lms-datepicker__pop">
          <div className="lms-datepicker__head">
            <button type="button" className="lms-datepicker__nav" aria-label="Previous month" onClick={() => shiftMonth(-1)}><ChevronLeft aria-hidden /></button>
            <span className="lms-datepicker__title" aria-live="polite">{MONTHS[view.getMonth()]} {view.getFullYear()}</span>
            <button type="button" className="lms-datepicker__nav" aria-label="Next month" onClick={() => shiftMonth(1)}><ChevronRight aria-hidden /></button>
          </div>
          <div ref={grid} role="grid" tabIndex={0} aria-label={`${MONTHS[view.getMonth()]} ${view.getFullYear()}`} aria-activedescendant={`${listId}-${iso(focusDay)}`} className="lms-datepicker__grid" onKeyDown={onGridKey}>
            {WEEKDAYS.map((w) => <span key={w} className="lms-datepicker__weekday" aria-hidden>{w.slice(0, 2)}</span>)}
            {days.map((d) => {
              const k = iso(d);
              const out = d.getMonth() !== view.getMonth();
              return (
                <button
                  key={k}
                  id={`${listId}-${k}`}
                  type="button"
                  tabIndex={-1}
                  role="gridcell"
                  aria-selected={k === value}
                  aria-label={label(k)}
                  disabled={isDisabled(d)}
                  className={cx('lms-datepicker__day', out && 'lms-datepicker__day--out', k === value && 'lms-datepicker__day--selected', k === todayIso && 'lms-datepicker__day--today', k === iso(focusDay) && 'lms-datepicker__day--focus')}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => pick(d)}
                >
                  {d.getDate()}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
});
