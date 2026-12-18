import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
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
  /** Wide player layout (Figma 1996:14395): black surface, header with a close button */
  wide?: boolean;
  /** Line under the title (wide only) */
  subtitle?: string;
  /** Form layout (Figma Modal "Add session"): title + description with a close button, content, buttons right-aligned in one row */
  form?: boolean;
  /** Form variant, wider (quiz builder) */
  large?: boolean;
  description?: string;
}

export function Dialog({ open, title, children, actions, onClose, dismissible = true, wide = false, subtitle, form = false, large = false, description }: DialogProps) {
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
      className={wide ? 'lms-dialog lms-dialog--wide' : form ? `lms-dialog lms-dialog--form${large ? ' lms-dialog--large' : ''}` : 'lms-dialog'}
      aria-labelledby="lms-dialog-title"
      onCancel={(e) => { if (!dismissible) e.preventDefault(); else onClose?.(); }}
    >
      <div className="lms-dialog__body">
        {wide || form ? (
          <div className="lms-dialog__head">
            <div className="lms-dialog__heading">
              <h2 id="lms-dialog-title" className="lms-dialog__title">{title}</h2>
              {(subtitle || description) && <p className={wide ? 'lms-dialog__subtitle' : 'lms-dialog__description'}>{subtitle ?? description}</p>}
            </div>
            <button type="button" className="lms-dialog__close" aria-label="Close" onClick={onClose}><X aria-hidden /></button>
          </div>
        ) : (
          <h2 id="lms-dialog-title" className="lms-dialog__title">{title}</h2>
        )}
        {children && <div className="lms-dialog__content">{children}</div>}
      </div>
      {actions && <div className="lms-dialog__actions">{actions}</div>}
    </dialog>
  );
}
