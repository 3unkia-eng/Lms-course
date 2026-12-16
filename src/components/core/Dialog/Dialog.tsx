import { useEffect, useRef, type ReactNode } from 'react';
import './Dialog.css';

/**
 * Dialog (structural · proposal). Not a Figma component yet: the Session
 * expired screen composes it by hand. Uses the native <dialog> element,
 * which traps focus and closes on Esc (when `dismissible`).
 * Slot: `children` (body) and `actions`.
 */
export interface DialogProps {
  open: boolean;
  title: string;
  children?: ReactNode;
  actions?: ReactNode;
  onClose?: () => void;
  dismissible?: boolean;
}

export function Dialog({ open, title, children, actions, onClose, dismissible = true }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let timer: number | undefined;
    if (open && !el.open) { el.removeAttribute('data-closing'); el.showModal(); }
    if (!open && el.open) {
      // play the exit animation first, then close (reduced motion: 0ms, closes at once)
      const raw = getComputedStyle(document.documentElement).getPropertyValue('--motion-duration-overlay').trim();
      const ms = raw.endsWith('ms') ? parseFloat(raw) : 0;
      if (!ms) el.close();
      else { el.setAttribute('data-closing', ''); timer = window.setTimeout(() => { el.close(); el.removeAttribute('data-closing'); }, ms); }
    }
    return () => window.clearTimeout(timer);
  }, [open]);
  return (
    <dialog
      ref={ref}
      className="lms-dialog"
      aria-labelledby="lms-dialog-title"
      onCancel={(e) => { if (!dismissible) e.preventDefault(); else onClose?.(); }}
    >
      <div className="lms-dialog__body">
        <h2 id="lms-dialog-title" className="lms-dialog__title">{title}</h2>
        {children && <div className="lms-dialog__content">{children}</div>}
      </div>
      {actions && <div className="lms-dialog__actions">{actions}</div>}
    </dialog>
  );
}
