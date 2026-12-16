import { useId } from 'react';
import { cx } from '../../../lib/cx';
import './Radio.css';

/** Radio group (Core · Figma Radio 808:6150): native radio inputs, 20px control + label. Arrow keys and focus come from the browser. */
export interface RadioOption<T extends string> { value: T; label: string; disabled?: boolean }

export interface RadioGroupProps<T extends string> {
  label: string;
  options: RadioOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

export function RadioGroup<T extends string>({ label, options, value, onChange, className }: RadioGroupProps<T>) {
  const name = useId();
  return (
    <div className={cx('lms-radio-group', className)} role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <label key={o.value} className={cx('lms-radio', o.disabled && 'lms-radio--disabled')}>
          <input className="lms-radio__input" type="radio" name={name} value={o.value} checked={o.value === value} disabled={o.disabled} onChange={() => onChange(o.value)} />
          <span className="lms-radio__control" aria-hidden />
          <span className="lms-radio__label">{o.label}</span>
        </label>
      ))}
    </div>
  );
}
