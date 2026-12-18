import { forwardRef, useCallback, useId, useLayoutEffect, useRef, type ReactNode } from 'react';
import { ChevronDown, Close } from '../../icons';
import { Select } from '../Select/Select';
import { DatePicker } from '../DatePicker/DatePicker';
import { cx } from '../../../lib/cx';
import './Input.css';

/**
 * Input (Core · Figma 247:1844)
 * One component for the Figma variants: single line, Multiline (textarea)
 * and Select (Input + Trailing icon). States: default, hover, focus (CSS),
 * error, disabled (props). Every state is a variant, no slots.
 */
type Option = { value: string; label: string };

/** Start times every 15 minutes, labelled 9:00 am. A value that isn't on the grid (older data) is added so it still shows. */
function timeOptions(current: string): Option[] {
  const fmt = (h: number, m: number) => `${h % 12 === 0 ? 12 : h % 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
  const list: Option[] = [];
  for (let h = 0; h < 24; h++) for (const m of [0, 15, 30, 45]) list.push({ value: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`, label: fmt(h, m) });
  if (current && !list.some((o) => o.value === current)) {
    const [h, m] = current.split(':').map(Number);
    if (!Number.isNaN(h) && !Number.isNaN(m)) list.push({ value: current, label: fmt(h, m) });
  }
  return list;
}

export interface InputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  /** Helper text under the field (Figma: Helper Text) */
  helper?: ReactNode;
  /** Error message; switches to the Error state and replaces the helper */
  error?: string;
  /** Silent limit: typing stops at max, no counter or error (Sani 2026-12-06) */
  maxLength?: number;
  multiline?: boolean;
  /** Visible lines of a multiline field before it grows (default 4; 1 = one control height, Figma "What students will learn") */
  rows?: number;
  /** Renders a select (Figma: Trailing icon = chevron-down) */
  options?: Option[];
  leadingIcon?: ReactNode;
  /** Fixed text before the value, e.g. "$" for a price (Figma Input › Show prefix). Not part of the value. */
  prefix?: string;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  /** Visually hide the label (it stays for screen readers) */
  hideLabel?: boolean;
  type?: 'text' | 'number' | 'search' | 'url' | 'date' | 'time';
  /** Earliest value for date inputs */
  min?: string;
  inputMode?: 'text' | 'decimal' | 'numeric';
  trailing?: ReactNode;
  id?: string;
  name?: string;
  className?: string;
  autoFocus?: boolean;
}

export const Input = forwardRef<HTMLInputElement & HTMLTextAreaElement & HTMLSelectElement, InputProps>(
  function Input(
    {
      label, value, onChange, placeholder, helper, error, maxLength, multiline, rows = 4, options, leadingIcon, prefix,
      disabled, readOnly, required, hideLabel, type = 'text', inputMode, trailing, id, name, className, autoFocus, min,
    },
    ref,
  ) {
    const autoId = useId();
    const own = useRef<HTMLInputElement & HTMLTextAreaElement & HTMLSelectElement | null>(null);
    const setRef = useCallback((el: HTMLInputElement & HTMLTextAreaElement & HTMLSelectElement | null) => {
      own.current = el;
      if (typeof ref === 'function') ref(el);
      else if (ref) ref.current = el;
    }, [ref]);
    // Multiline grows with its text (no drag handle): reset, then fit the content.
    useLayoutEffect(() => {
      const el = own.current;
      if (!multiline || !el) return;
      el.style.height = 'auto';
      el.style.height = `${el.scrollHeight}px`;
    }, [multiline, value]);
    const clear = () => { onChange(''); own.current?.focus(); };
    const fieldId = id ?? `input-${autoId}`;
    const helperId = `${fieldId}-helper`;
    const helperText = error ?? helper;
    // Date and time use our own pickers, never the browser's native ones (they look different in every browser).
    const opts = options ?? (type === 'time' ? timeOptions(value) : undefined);
    const shared = {
      id: fieldId,
      name,
      value,
      disabled,
      readOnly,
      required,
      autoFocus,
      // The browser's saved-value suggestions paint the field blue and don't fit course content.
      autoComplete: 'off',
      'aria-invalid': error ? true : undefined,
      'aria-describedby': helperText ? helperId : undefined,
      className: 'lms-input__control',
    } as const;

    return (
      <div
        className={cx(
          'lms-input',
          error && 'lms-input--error',
          disabled && 'lms-input--disabled',
          multiline && 'lms-input--multiline',
          multiline && rows === 1 && 'lms-input--one-row',
          className,
        )}
      >
        <label htmlFor={fieldId} className={cx('lms-input__label', hideLabel && 'visually-hidden')}>
          {label}
        </label>
        <div className="lms-input__field">
          {leadingIcon && <span className="lms-input__icon" aria-hidden>{leadingIcon}</span>}
          {prefix && !opts && <span className="lms-input__prefix" aria-hidden>{prefix}</span>}
          {type === 'date' && !opts ? (
            <DatePicker
              ref={setRef as unknown as React.Ref<HTMLButtonElement>}
              id={fieldId}
              value={value}
              min={min}
              onChange={onChange}
              placeholder={placeholder}
              disabled={disabled}
              invalid={!!error}
              describedBy={helperText ? helperId : undefined}
            />
          ) : opts ? (
            <Select
              ref={setRef as unknown as React.Ref<HTMLButtonElement>}
              id={fieldId}
              value={value}
              options={opts}
              onChange={onChange}
              placeholder={placeholder ?? (type === 'time' ? 'Select time' : undefined)}
              disabled={disabled}
              invalid={!!error}
              describedBy={helperText ? helperId : undefined}
            />
          ) : multiline ? (
            <textarea
              {...shared}
              ref={setRef}
              placeholder={placeholder}
              maxLength={maxLength}
              rows={rows}
              onChange={(e) => onChange(e.target.value)}
            />
          ) : (
            <input
              {...shared}
              ref={setRef}
              type={type}
              min={min}
              inputMode={inputMode}
              placeholder={placeholder}
              maxLength={maxLength}
              onChange={(e) => onChange(e.target.value)}
            />
          )}
          {type === 'search' && value && !disabled && !readOnly && (
            <button type="button" className="lms-input__clear" aria-label={`Clear ${label.toLowerCase()}`} onClick={clear}>
              <Close aria-hidden />
            </button>
          )}
          {opts && type !== 'time' && <ChevronDown className="lms-input__icon lms-input__chevron" aria-hidden />}
          {trailing}
        </div>
        {helperText && (
          <p id={helperId} className="lms-input__helper" role={error ? 'alert' : undefined}>
            {helperText}
          </p>
        )}
      </div>
    );
  },
);
