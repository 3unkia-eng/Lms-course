import { useEffect, useId, useLayoutEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, Minus, Moon, Sun } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Select } from '../components/core/Select/Select';
import { usePrototype, type PrototypeSettings } from '../data/prototype';
import { markDemoDirty, panelVisible } from '../data/demoGuard';
import { DEMO_TEMPLATES, useDemoActions, useDemoUi, useDemoValues, type DemoControlDef, type DemoTemplate } from '../data/demo';
import { useToast } from './toast';
import { useStore } from '../data/store';
import { useNotifications } from '../data/notifications';
import { sampleCourse } from '../data/seed';
import { useTour } from '../features/tour/TourProvider';
import './DemoPanel.css';

/**
 * Demo panel (moderator tooling, not product UI). Shown by default as a floating button at the bottom right; `?panel=off` hides it.
 *
 * Rules (Agent.md §11):
 *  1. It lists only what is on screen now (controls register while mounted; dialog settings exist only while the dialog is open).
 *  2. Clicks inside it never reach the app: no outside-click handler sees them and focus is not moved,
 *     so menus, selects, dialogs and toasts stay as they are.
 *  3. Any number of states can be on at once.
 *  4. A focus outline marks the region a control changes, above every layer. It can be turned off.
 *  5. It opens and closes only when the person presses the button.
 */

/** The panel lives in one host element. While a modal <dialog> is open the rest of the page is inert,
 *  so the host moves into the dialog (top layer) and back to <body> when it closes. */
function useHost(): HTMLDivElement {
  const [host] = useState(() => {
    const el = document.createElement('div');
    el.setAttribute('data-demo-host', '');
    return el;
  });
  useLayoutEffect(() => {
    const place = () => {
      const dialogs = Array.from(document.querySelectorAll<HTMLDialogElement>('dialog[open]'));
      const target = dialogs[dialogs.length - 1] ?? document.body;
      if (host.parentElement !== target) target.appendChild(host);
    };
    place();
    const mo = new MutationObserver(place);
    mo.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['open'] });
    // Clicks in the panel are not user clicks: stop them before any document-level "click outside" handler.
    const stop = (e: Event) => e.stopPropagation();
    const events = ['mousedown', 'mouseup', 'pointerdown', 'pointerup', 'click', 'dblclick', 'touchstart', 'touchend', 'contextmenu'];
    events.forEach((n) => host.addEventListener(n, stop));
    // Keep focus where it was (an open input, menu or dialog keeps its focus).
    const keepFocus = (e: Event) => { if (!(e.target instanceof HTMLInputElement && e.target.type === 'text')) e.preventDefault(); };
    host.addEventListener('mousedown', keepFocus);
    return () => {
      mo.disconnect();
      events.forEach((n) => host.removeEventListener(n, stop));
      host.removeEventListener('mousedown', keepFocus);
      host.remove();
    };
  }, [host]);
  return host;
}

function regionElements(def: DemoControlDef): HTMLElement[] {
  const sel = def.target ?? `[data-demo-region~="${def.id}"]`;
  return Array.from(document.querySelectorAll<HTMLElement>(sel)).filter((el) => !el.closest('[data-demo-host]'));
}

/** Union box of an element (or of its children when it has no box of its own, display: contents). */
function boxOf(el: HTMLElement): DOMRect[] {
  if (getComputedStyle(el).display === 'contents') return Array.from(el.children).flatMap((c) => boxOf(c as HTMLElement));
  const r = el.getBoundingClientRect();
  return r.width || r.height ? [r] : [];
}

function FocusOutline({ def }: { def: DemoControlDef }) {
  const [box, setBox] = useState<{ top: number; left: number; width: number; height: number } | null>(null);
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const rects = regionElements(def).flatMap(boxOf);
      if (!rects.length) setBox((b) => (b ? null : b));
      else {
        const top = Math.min(...rects.map((r) => r.top));
        const left = Math.min(...rects.map((r) => r.left));
        const right = Math.max(...rects.map((r) => r.right));
        const bottom = Math.max(...rects.map((r) => r.bottom));
        setBox((b) => (b && b.top === top && b.left === left && b.width === right - left && b.height === bottom - top ? b : { top, left, width: right - left, height: bottom - top }));
      }
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [def]);
  if (!box) return null;
  return (
    <div
      className="demo-outline"
      aria-hidden
      style={{ top: box.top, left: box.left, width: box.width, height: box.height }}
    >
      <span className="demo-outline__tag">{def.label}</span>
    </div>
  );
}

/** One accordion row of the panel: a section of the page (or a group of settings) that lists its states. */
function Section({ title, active, defaultOpen = false, onHover, children }: { title: string; active?: boolean; defaultOpen?: boolean; onHover?: (on: boolean) => void; children: ReactNode }) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  return (
    <div className={`demo-acc${open ? ' is-open' : ''}`} onMouseEnter={() => onHover?.(true)} onMouseLeave={() => onHover?.(false)}>
      <button type="button" className="demo-acc__head" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        <span className="demo-acc__title">{title}{active && <span className="demo-acc__dot" aria-label="Preview active" />}</span>
        <ChevronDown aria-hidden />
      </button>
      {open && <div className="demo-acc__body" id={id}>{children}</div>}
    </div>
  );
}

/** The states of one control as a list; the chosen one has a check. */
function StateList({ def, value, onChange }: { def: DemoControlDef; value: string; onChange: (v: string) => void }) {
  return (
    <ul className="demo-states" role="radiogroup" aria-label={def.label}>
      {def.options.map((o, i) => {
        const on = (value || def.options[0].value) === o.value;
        return (
          <li key={o.value}>
            <button type="button" role="radio" aria-checked={on} className={on ? 'is-on' : undefined} onClick={() => onChange(o.value)}>
              <span>{i === 0 ? 'Default' : o.label}</span>
              {on && <Check aria-hidden />}
            </button>
            {o.gap && <span className="demo-panel__gap">No Figma design for this state yet</span>}
          </li>
        );
      })}
    </ul>
  );
}

export function DemoPanel() {
  const { settings, set } = usePrototype();
  const ui = useDemoUi();
  const values = useDemoValues();
  const actions = useDemoActions();
  const { reset, getCourse, updateCourse } = useStore();
  const { receive } = useNotifications();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const host = useHost();
  const toast = useToast();
  const tour = useTour();
  /** Moderator tooling lives on the Dashboard only (Sani 2026-12-18); ?panel=off hides it there too */
  const hidden = !panelVisible() || pathname !== '/';
  useEffect(() => {
    document.body.classList.toggle('demo-open', ui.open && !hidden);
    return () => document.body.classList.remove('demo-open');
  }, [ui.open, hidden]);
  const [template, setTemplate] = useState<string | null>(null);
  // True while the "New instructor" template has emptied the courses, so leaving it can restore them.
  const [emptied, setEmptied] = useState(false);
  // Flaky network: the connection drops and comes back on its own (offline banner, then "Back online" toast).
  useEffect(() => {
    if (template !== 'flaky') return;
    let off = true;
    const id = window.setInterval(() => { off = !off; set({ offline: off }); }, 4000);
    return () => window.clearInterval(id);
  }, [template, set]);
  if (hidden) return null;

  const courseId = pathname.match(/^\/courses\/([^/]+)/)?.[1];
  const course = getCourse(courseId);
  const focusDef = ui.controls.find((c) => c.id === ui.focusId);

  const clearAll = () => {
    actions.reset();
    setTemplate(null);
    set({ offline: false, sessionExpired: false, latency: 700 });
    if (emptied) { reset(); setEmptied(false); navigate('/'); }
  };
  const applyTemplate = (t: DemoTemplate) => {
    if (template === t.id) { clearAll(); return; } // clicking the active template turns it off
    actions.replace(t.values);
    set({ offline: !!t.app?.offline, sessionExpired: !!t.app?.sessionExpired, latency: t.app?.latency ?? 700 });
    if (t.newInstructor) { reset(true); setEmptied(true); navigate('/'); }
    else if (emptied) { reset(); setEmptied(false); navigate('/'); }
    setTemplate(t.id);
    // after the "Back online" toast (one toast shows at a time)
    if (t.notice) window.setTimeout(() => toast.show({ tone: 'warning', message: t.notice! }), 400);
  };

  // Dialog controls first (what is on top), then the screen, in the order they appeared.
  const controls = [...ui.controls].sort((a, b) => Number(!!b.dialog) - Number(!!a.dialog));
  const isOn = (c: DemoControlDef) => (values[c.id] ?? c.options[0].value) !== c.options[0].value;
  const appOn = [settings.offline, settings.sessionExpired, settings.latency !== 700].filter(Boolean).length;
  const active = controls.filter(isOn).length + appOn;
  const titleOf = (c: DemoControlDef) => (c.dialog ? `Dialog · ${c.group}` : c.group === c.label ? c.label : `${c.group} · ${c.label}`);

  const body: ReactNode = (
    <div className="demo-panel">
      {ui.open ? (
        <section className="demo-panel__sheet" id="demo-panel" aria-label="Demo states">
          <header className="demo-panel__header">
            <strong>Demo states</strong>
            <button type="button" className="demo-panel__minimize" onClick={() => actions.setOpen(false)}><Minus aria-hidden /> Minimize</button>
          </header>

          <h2 className="demo-panel__label">Page sections</h2>
          <div className="demo-panel__list">
            {controls.length === 0 && <p className="demo-panel__hint">Nothing on this screen has extra states.</p>}
            {controls.map((def, i) => (
              <Section key={def.id} title={titleOf(def)} active={isOn(def)} defaultOpen={i === 0} onHover={(on) => actions.highlight(on ? def.id : null)}>
                <StateList def={def} value={values[def.id] ?? def.options[0].value} onChange={(v) => { actions.setValue(def.id, v); setTemplate(null); }} />
              </Section>
            ))}
          </div>

          <h2 className="demo-panel__label">Whole app</h2>
          <div className="demo-panel__list">
            <Section title="Templates" active={!!template}>
              <ul className="demo-states" role="radiogroup" aria-label="Templates">
                {DEMO_TEMPLATES.map((t) => (
                  <li key={t.id}>
                    <button type="button" role="radio" aria-checked={template === t.id} className={template === t.id ? 'is-on' : undefined} title={t.hint} onClick={() => applyTemplate(t)}>
                      <span>{t.label}<small className="demo-states__hint">{t.hint}</small></span>{template === t.id && <Check aria-hidden />}
                    </button>
                  </li>
                ))}
              </ul>
            </Section>
            <Section title="Connection" active={appOn > 0}>
              <label className="demo-panel__check"><input type="checkbox" checked={settings.offline} onChange={(e) => set({ offline: e.target.checked })} /><span>Offline</span></label>
              <label className="demo-panel__check"><input type="checkbox" checked={settings.sessionExpired} onChange={(e) => set({ sessionExpired: e.target.checked })} /><span>Session expired</span></label>
              <div className="demo-panel__field"><span id="dp-latency">Latency</span>
                <Select id="dp-latency-s" labelledBy="dp-latency" value={String(settings.latency)} options={[{ value: '0', label: 'None' }, { value: '700', label: 'Normal' }, { value: '2500', label: 'Slow' }]} onChange={(v) => set({ latency: Number(v) })} />
              </div>
            </Section>
            <Section title="Design system modes">
              <label className="demo-panel__check"><input type="checkbox" checked={settings.theme === 'dark'} onChange={(e) => set({ theme: e.target.checked ? 'dark' : 'light' })} /><span>{settings.theme === 'dark' ? <Moon aria-hidden /> : <Sun aria-hidden />} Dark mode</span></label>
              {([
                ['Brand', 'brand', [['default', 'Default'], ['red-brand', 'Red brand']]],
                ['Radius', 'radius', [['default', 'Default'], ['none-radius', 'None radius']]],
                ['Font', 'font', [['default', 'Inter'], ['new-font', 'New font (mono)']]],
              ] as const).map(([label, key, opts]) => (
                <div className="demo-panel__field" key={key}><span id={`dp-${key}`}>{label}</span>
                  <Select id={`dp-${key}-s`} labelledBy={`dp-${key}`} value={String(settings[key])} options={opts.map(([value, l]) => ({ value, label: l }))} onChange={(v) => set({ [key]: v } as Partial<PrototypeSettings>)} />
                </div>
              ))}
            </Section>
            <Section title="Notifications">
              <button type="button" className="demo-panel__btn" onClick={receive}>Send a new notification (bell shakes)</button>
            </Section>
            <Section title="Guided tour">
              <button type="button" className="demo-panel__btn" onClick={() => { actions.setOpen(false); tour.start(); }}>Start tour</button>
              <button type="button" className="demo-panel__btn" onClick={() => { actions.setOpen(false); tour.showWelcome(); }}>Show welcome message</button>
            </Section>
            <Section title="Data">
              {course && <button type="button" className="demo-panel__btn" onClick={() => updateCourse(course.id, sampleCourse())}>Fill this course with sample data</button>}
              <label className="demo-panel__check"><input type="checkbox" checked={settings.newCourseSample} onChange={(e) => set({ newCourseSample: e.target.checked })} /><span>New course starts with sample data</span></label>
              <button type="button" className="demo-panel__btn" onClick={() => { reset(); setEmptied(false); navigate('/'); }}>Reset sample courses</button>
              <button type="button" className="demo-panel__btn" onClick={() => { reset(true); setEmptied(true); navigate('/'); }}>New instructor (no courses)</button>
            </Section>
          </div>

          <div className="demo-panel__guide">
            <span id="dp-guide">Section guide</span>
            <button type="button" role="switch" aria-checked={ui.outline} aria-labelledby="dp-guide" className="demo-panel__switch" title="Outline the part of the screen that a state changes" onClick={() => actions.setOutline(!ui.outline)}>{ui.outline ? 'On' : 'Off'}</button>
          </div>
          <footer className="demo-panel__footer">
            <span>{active} {active === 1 ? 'preview' : 'previews'} active</span>
            <button type="button" className="demo-panel__btn demo-panel__btn--reset" disabled={active === 0 && !template && !emptied} onClick={clearAll}>Reset all</button>
          </footer>
        </section>
      ) : null}
      <button type="button" className="demo-panel__fab" aria-expanded={ui.open} aria-controls="demo-panel" onClick={() => { markDemoDirty(); actions.setOpen(!ui.open); }}>
        Demo states{active > 0 && <span className="demo-panel__count">{active}</span>}
      </button>
      {ui.open && ui.outline && focusDef && <FocusOutline def={focusDef} />}
    </div>
  );
  return createPortal(body, host);
}
