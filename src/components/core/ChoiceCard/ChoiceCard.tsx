import type { ReactNode } from 'react';
import { cx } from '../../../lib/cx';
import './ChoiceCard.css';

/**
 * ChoiceCard (Figma Choice card, 2026-12-12): one option of a radio group shown as a card.
 * States: default, hover, selected, focus. Title + description, icon top-right.
 */
export interface ChoiceOption<T extends string> { value: T; title: string; description: string; icon: ReactNode }

export interface ChoiceGroupProps<T extends string> {
  label: string;
  value: T;
  options: ChoiceOption<T>[];
  onChange: (value: T) => void;
}

export function ChoiceGroup<T extends string>({ label, value, options, onChange }: ChoiceGroupProps<T>) {
  return (
    <div className="field" role="radiogroup" aria-label={label}>
      <span className="field__label" aria-hidden>{label}</span>
      <div className="lms-choice-grid">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={o.value === value}
            className={cx('lms-choice', o.value === value && 'lms-choice--selected')}
            onClick={() => onChange(o.value)}
          >
            <span className="lms-choice__icon" aria-hidden>{o.icon}</span>
            <span className="lms-choice__title">{o.title}</span>
            <span className="lms-choice__description">{o.description}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
