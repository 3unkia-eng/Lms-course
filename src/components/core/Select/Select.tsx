import { forwardRef, useEffect, useId, useImperativeHandle, useRef, useState, type KeyboardEvent } from 'react';
import { Check } from '../../icons';
import { cx } from '../../../lib/cx';
import { usePresence } from '../../../lib/usePresence';
import './Select.css';

/**
 * Select: custom-rendered listbox so it looks identical on macOS and Windows (no native <select>).
 * Keyboard: Enter/Space/ArrowDown open, arrows move, Home/End, type-ahead, Enter picks, Esc closes.
 * The popover opens below the control, or above when there is no room, and animates with the overlay motion tokens.
 */
export interface SelectOption { value: string; label: string }

export interface SelectProps {
  id: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  describedBy?: string;
  invalid?: boolean;
  className?: string;
  /** Overrides the visible label of the current value */
  labelledBy?: string;
}

export const Select = forwardRef<HTMLButtonElement, SelectProps>(function Select(
  { id, value, options, onChange, placeholder, disabled, describedBy, invalid, className, labelledBy },
  ref,
) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [up, setUp] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const typed = useRef({ text: '', t: 0 });
  const listId = useId();
  const { mounted, state } = usePresence(open);
  useImperativeHandle(ref, () => btn.current as HTMLButtonElement);

  const selected = options.findIndex((o) => o.value === value);
  const current = selected >= 0 ? options[selected] : undefined;

  const show = () => {
    if (disabled) return;
    // Always opens downward (Sani 2026-12-16); if there is no room the page scrolls it into view.
    setUp(false);
    window.setTimeout(() => list.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 0);
    setActive(selected >= 0 ? selected : 0);
    setOpen(true);
  };
  const close = (focus = true) => { setOpen(false); if (focus) btn.current?.focus(); };
  const pick = (i: number) => { const o = options[i]; if (o) { onChange(o.value); close(); } };

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  useEffect(() => {
    // Scroll only the list itself: scrollIntoView could also scroll the page and make it jump while the list opens.
    const ul = list.current;
    const el = ul?.children[active] as HTMLElement | undefined;
    if (!open || !ul || !el) return;
    if (el.offsetTop < ul.scrollTop) ul.scrollTop = el.offsetTop;
    else if (el.offsetTop + el.offsetHeight > ul.scrollTop + ul.clientHeight) ul.scrollTop = el.offsetTop + el.offsetHeight - ul.clientHeight;
  }, [active, open]);

  const onKey = (e: KeyboardEvent) => {
    if (disabled) return;
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); show(); }
      return;
    }
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, options.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    else if (e.key === 'Home') { e.preventDefault(); setActive(0); }
    else if (e.key === 'End') { e.preventDefault(); setActive(options.length - 1); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(active); }
    else if (e.key === 'Tab') setOpen(false);
    else if (e.key.length === 1) {
      window.clearTimeout(typed.current.t);
      typed.current.text += e.key.toLowerCase();
      typed.current.t = window.setTimeout(() => { typed.current.text = ''; }, 600);
      const hit = options.findIndex((o) => o.label.toLowerCase().startsWith(typed.current.text));
      if (hit >= 0) setActive(hit);
    }
  };

  return (
    <div ref={root} className={cx('lms-select', className)}>
      <button
        ref={btn}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        aria-invalid={invalid || undefined}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        disabled={disabled}
        className={cx('lms-input__control', 'lms-select__button', !current && 'lms-select__button--placeholder')}
        onClick={() => (open ? close(false) : show())}
        onKeyDown={onKey}
      >
        {current?.label ?? placeholder ?? ''}
      </button>
      {mounted && (
        <ul
          ref={list}
          id={listId}
          role="listbox"
          tabIndex={-1}
          data-state={state}
          className={cx('lms-select__list', up && 'lms-select__list--up')}
        >
          {options.map((o, i) => (
            <li
              key={o.value}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === selected}
              className={cx('lms-select__option', i === active && 'lms-select__option--active', i === selected && 'lms-select__option--selected')}
              onMouseEnter={() => setActive(i)}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => pick(i)}
            >
              <span className="lms-select__label">{o.label}</span>
              {i === selected && <Check className="lms-select__check" aria-hidden />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
});
