import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { cx } from '../../../lib/cx';
import { usePresence } from '../../../lib/usePresence';
import './Menu.css';

/**
 * Menu (Core · Figma Menu, v3 components): a popover list of Menu items opened from a trigger.
 * Item states via Menu item/* tokens (default, hover, pressed, danger, disabled). Keyboard: Enter/Space or
 * ArrowDown opens and focuses the first item, arrows move, Home/End jump, Esc closes and returns focus.
 */
export interface MenuItem {
  label: string;
  icon?: ReactNode;
  onSelect?: () => void;
  danger?: boolean;
  disabled?: boolean;
  /** Draws a Divider above this item */
  dividerBefore?: boolean;
  /** Small text under the label (notifications) */
  description?: ReactNode;
  /** Trailing element, e.g. an unread dot */
  trailing?: ReactNode;
  /** Custom row content (e.g. a Notification item) replacing icon + label; `label` is still the accessible name */
  content?: ReactNode;
}

export interface MenuProps {
  /** Renders the trigger. Spread `props` on the button. */
  trigger: (props: { ref: (el: HTMLButtonElement | null) => void; onClick: () => void; onKeyDown: (e: KeyboardEvent) => void; 'aria-haspopup': 'menu'; 'aria-expanded': boolean; 'aria-controls': string }) => ReactNode;
  items: MenuItem[];
  label: string;
  align?: 'start' | 'end';
  /** Optional header (title) and footer (e.g. "View all") inside the popover */
  header?: ReactNode;
  footer?: (close: () => void) => ReactNode;
  className?: string;
  wide?: boolean;
  /** Panel layout: edge-to-edge header, dividers and footer (notifications) */
  panel?: boolean;
}

export function Menu({ trigger, items, label, align = 'end', header, footer, className, wide, panel }: MenuProps) {
  const [open, setOpen] = useState(false);
  const { mounted, state } = usePresence(open);
  const id = useId();
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const popoverRef = useRef<HTMLDivElement>(null);
  const [up, setUp] = useState(false);
  const enabled = items.map((it, i) => (it.disabled ? -1 : i)).filter((i) => i >= 0);

  /* Flip above the trigger when the popover would run off the bottom of the viewport and there is room above */
  useLayoutEffect(() => {
    if (!open) { setUp(false); return; }
    const pop = popoverRef.current; const trig = triggerRef.current;
    if (!pop || !trig) return;
    const h = pop.offsetHeight; const r = trig.getBoundingClientRect(); const gap = 8;
    setUp(r.bottom + gap + h > window.innerHeight && r.top - gap - h >= 0);
  }, [open]);

  const close = (focusTrigger = true) => {
    setOpen(false);
    if (focusTrigger) triggerRef.current?.focus();
  };
  const focusItem = (i: number) => itemRefs.current[i]?.focus();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  const openAndFocus = (first = true) => {
    setOpen(true);
    requestAnimationFrame(() => focusItem(first ? enabled[0] : enabled[enabled.length - 1]));
  };

  const onTriggerKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); openAndFocus(true); }
    if (e.key === 'ArrowUp') { e.preventDefault(); openAndFocus(false); }
  };

  const onMenuKey = (e: KeyboardEvent) => {
    const current = enabled.indexOf(itemRefs.current.findIndex((el) => el === document.activeElement));
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); focusItem(enabled[(current + 1) % enabled.length]); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); focusItem(enabled[(current - 1 + enabled.length) % enabled.length]); }
    else if (e.key === 'Home') { e.preventDefault(); focusItem(enabled[0]); }
    else if (e.key === 'End') { e.preventDefault(); focusItem(enabled[enabled.length - 1]); }
    else if (e.key === 'Tab') setOpen(false);
  };

  return (
    <div ref={rootRef} className={cx('lms-menu', className)}>
      {trigger({
        ref: (el) => { triggerRef.current = el; },
        onClick: () => (open ? setOpen(false) : setOpen(true)),
        onKeyDown: onTriggerKey,
        'aria-haspopup': 'menu',
        'aria-expanded': open,
        'aria-controls': id,
      })}
      {mounted && (
        <div ref={popoverRef} data-state={state} className={cx('lms-menu__popover', `lms-menu__popover--${align}`, up && 'lms-menu__popover--up', wide && 'lms-menu__popover--wide', panel && 'lms-menu__popover--panel')} onKeyDown={onMenuKey}>
          {header && <div className="lms-menu__header">{header}</div>}
          <ul id={id} role="menu" aria-label={label} className="lms-menu__list">
            {items.map((it, i) => (
              <li key={it.label + i} role="none">
                {it.dividerBefore && <hr className="lms-menu__divider" />}
                <button
                  ref={(el) => { itemRefs.current[i] = el; }}
                  type="button"
                  role="menuitem"
                  disabled={it.disabled}
                  className={cx('lms-menu__item', it.danger && 'lms-menu__item--danger', (it.description != null || it.content != null) && 'lms-menu__item--rich', it.content != null && 'lms-menu__item--content')}
                  onClick={() => { close(); it.onSelect?.(); }}
                >
                  {it.content ?? (
                    <>
                      {it.icon && <span className="lms-menu__icon" aria-hidden>{it.icon}</span>}
                      <span className="lms-menu__text">
                        <span className="lms-menu__label">{it.label}</span>
                        {it.description != null && <span className="lms-menu__description">{it.description}</span>}
                      </span>
                      {it.trailing}
                    </>
                  )}
                </button>
              </li>
            ))}
          </ul>
          {footer && <div className="lms-menu__footer">{footer(() => close(false))}</div>}
        </div>
      )}
    </div>
  );
}
