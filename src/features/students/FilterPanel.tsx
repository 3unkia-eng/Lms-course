import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { Button, Input } from '../../components/core';
import { usePresence } from '../../lib/usePresence';
import './FilterPanel.css';

/**
 * Filter panel: ONE outlined icon button that opens a popover with labelled selects (Select via Input `options`).
 * The button shows how many filters are on. Esc or a click outside closes it; the select lists open inside the panel.
 */
export interface FilterField { id: string; label: string; value: string; options: { value: string; label: string }[]; onChange: (v: string) => void }

export function FilterPanel({ fields, header = 'Filters', demoOpen }: { fields: FilterField[]; header?: ReactNode; demoOpen?: boolean }) {
  const [open, setOpen] = useState(false);
  const { mounted, state } = usePresence(open);
  const root = useRef<HTMLDivElement>(null);
  const panelId = useId();
  useEffect(() => { if (demoOpen) setOpen(true); }, [demoOpen]);
  const count = fields.filter((f) => f.value !== '').length;

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  return (
    <div ref={root} className="lms-filter" onKeyDown={(e) => { if (e.key === 'Escape' && open) { e.stopPropagation(); setOpen(false); root.current?.querySelector<HTMLButtonElement>('.lms-filter__btn')?.focus(); } }}>
      <Button
        appearance="outlined"
        intent="neutral"
        leadingIcon={<SlidersHorizontal />}
        className={count ? 'lms-filter__btn lms-filter__btn--on' : 'lms-filter__btn'}
        aria-label={count ? `Filters, ${count} on` : 'Filters'}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
      >
        Filters
      </Button>
      {count > 0 && <span className="lms-filter__count" aria-hidden>{count}</span>}
      {mounted && (
        <div id={panelId} role="dialog" aria-label="Filters" data-state={state} className="lms-filter__panel">
          <p className="lms-filter__header">{header}</p>
          <div className="lms-filter__fields">
            {fields.map((f) => (
              <Input key={f.id} label={f.label} value={f.value} onChange={f.onChange} options={f.options} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
