import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import './Chip.css';

/**
 * Chip (Figma "Chip" 808:6231): a small rounded label; with `onRemove` it ends in an × button.
 * Used for active filters. The remove button is labelled "Remove <label>" for screen readers.
 */
export function Chip({ children, onRemove, removeLabel, className = '' }: { children: ReactNode; onRemove?: () => void; removeLabel?: string; className?: string }) {
  return (
    <span className={`lms-chip ${className}`.trim()}>
      <span className="lms-chip__label">{children}</span>
      {onRemove && (
        <button type="button" className="lms-chip__remove" aria-label={removeLabel ?? 'Remove'} onClick={onRemove}>
          <X aria-hidden />
        </button>
      )}
    </span>
  );
}
