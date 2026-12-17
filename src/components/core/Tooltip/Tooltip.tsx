import { useId, type ReactNode } from 'react';
import './Tooltip.css';

/**
 * Tooltip (Figma Tooltip 809:6362): short text on hover or keyboard focus, above its trigger.
 * `focusable` makes the wrapper reachable by keyboard, for triggers that are disabled buttons (they cannot take focus themselves).
 * Without `text` it renders the children unchanged.
 */
export function Tooltip({ text, children, focusable = false }: { text?: ReactNode; children: ReactNode; focusable?: boolean }) {
  const id = useId();
  if (!text) return <>{children}</>;
  return (
    <span className="lms-tooltip" tabIndex={focusable ? 0 : undefined} aria-describedby={id}>
      {children}
      <span role="tooltip" id={id} className="lms-tooltip__body">{text}</span>
    </span>
  );
}
