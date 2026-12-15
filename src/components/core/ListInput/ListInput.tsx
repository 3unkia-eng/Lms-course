import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { Close } from '../../icons';
import { cx } from '../../../lib/cx';
import './ListInput.css';

/**
 * ListInput: type a value, press Enter to add it to a list.
 *  - variant "chips": tags shown as removable chips under the field (comma also adds). Stored comma-separated.
 *  - variant "list": one requirement per row, removable. Stored newline-separated.
 * Backspace on an empty field removes the last item. Duplicates are ignored (case-insensitive).
 */
export interface ListInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  variant: 'chips' | 'list';
  placeholder?: string;
  helper?: string;
  /** Silent cap on the number of items */
  max?: number;
}

const SEP = { chips: ',', list: '\n' } as const;

export function ListInput({ label, value, onChange, variant, placeholder, helper, max }: ListInputProps) {
  const sep = SEP[variant];
  const items = value.split(sep).map((v) => v.trim()).filter(Boolean);
  const [draft, setDraft] = useState('');
  const [note, setNote] = useState<string>();
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const save = (next: string[]) => onChange(next.join(sep === '\n' ? '\n' : ', '));

  const add = (raw: string) => {
    const t = raw.trim();
    if (!t) return;
    if (items.some((i) => i.toLowerCase() === t.toLowerCase())) { setNote('Already added'); setDraft(''); return; }
    if (max && items.length >= max) { setNote(`You can add up to ${max}`); return; }
    setNote(undefined);
    save([...items, t]);
    setDraft('');
  };
  const remove = (i: number) => { save(items.filter((_, k) => k !== i)); setNote(undefined); input.current?.focus(); };

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || (variant === 'chips' && e.key === ',')) { e.preventDefault(); add(draft); }
    else if (e.key === 'Backspace' && !draft && items.length) remove(items.length - 1);
  };
  const text = note ?? helper;

  return (
    <div className="lms-list-input">
      <label htmlFor={id} className="lms-input__label">{label}</label>
      <div className="lms-input__field">
        <input
          ref={input}
          id={id}
          className="lms-input__control"
          value={draft}
          autoComplete="off"
          placeholder={placeholder}
          aria-describedby={text ? `${id}-h` : undefined}
          onChange={(e) => { setDraft(e.target.value.replace(variant === 'chips' ? /,/g : /\n/g, '')); setNote(undefined); }}
          onKeyDown={onKey}
          onBlur={() => add(draft)}
        />
      </div>
      {text && <p id={`${id}-h`} className="lms-input__helper" aria-live="polite">{text}</p>}
      {items.length > 0 && (
        <ul className={cx('lms-list-input__items', `lms-list-input__items--${variant}`)} aria-label={label}>
          {items.map((t, i) => (
            <li key={t} className="lms-list-input__item">
              <span className="lms-list-input__text">{t}</span>
              <button type="button" className="lms-list-input__remove" aria-label={`Remove ${t}`} onClick={() => remove(i)}>
                <Close aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
