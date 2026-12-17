import { useEffect, useLayoutEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { FlaskConical, Moon, ScanLine, Sun, X } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Select } from '../components/core/Select/Select';
import { usePrototype, type PrototypeSettings } from '../data/prototype';
import { DEMO_TEMPLATES, useDemoActions, useDemoUi, useDemoValues, type DemoControlDef, type DemoTemplate } from '../data/demo';
import { useStore } from '../data/store';
import { sampleCourse } from '../data/seed';
import './DemoPanel.css';

/**
 * Demo panel (moderator tooling, not product UI). Hidden by default; `?panel=on` shows a floating button at the bottom right.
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

function Row({ def, value, onChange }: { def: DemoControlDef; value: string; onChange: (v: string) => void }) {
  const { highlight } = useDemoActions();
  const labelId = `demo-${def.id}`;
  const toggle = def.options.length === 2;
  const current = def.options.find((o) => o.value === value) ?? def.options[0];
  return (
    <div className="demo-panel__row" onMouseEnter={() => highlight(def.id)} onMouseLeave={() => highlight(null)}>
      {toggle ? (
        <label className="demo-panel__check">
          <input type="checkbox" checked={value === def.options[1].value} onChange={(e) => onChange(def.options[e.target.checked ? 1 : 0].value)} />
          <span>{def.label}: {def.options[1].label}</span>
        </label>
      ) : (
        <div className="demo-panel__field">
          <span id={labelId}>{def.label}</span>
          <Select id={`${labelId}-s`} labelledBy={labelId} value={value} onChange={onChange} options={def.options.map((o) => ({ value: o.value, label: o.label }))} />
        </div>
      )}
      {current.gap && <span className="demo-panel__gap">No Figma design for this state yet</span>}
    </div>
  );
}

export function DemoPanel() {
  const { settings, set } = usePrototype();
  const ui = useDemoUi();
  const values = useDemoValues();
  const actions = useDemoActions();
  const { reset, getCourse, updateCourse } = useStore();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const host = useHost();
  const hidden = new URLSearchParams(window.location.search || window.location.hash.split('?')[1] || '').get('panel') !== 'on';
  useEffect(() => {
    document.body.classList.toggle('demo-open', ui.open && !hidden);
    return () => document.body.classList.remove('demo-open');
  }, [ui.open, hidden]);
  if (hidden) return null;

  const courseId = pathname.match(/^\/courses\/([^/]+)/)?.[1];
  const course = getCourse(courseId);
  const focusDef = ui.controls.find((c) => c.id === ui.focusId);

  // Dialog controls first (what is on top), then the screen, in the order they appeared.
  const groups: { name: string; dialog: boolean; items: DemoControlDef[] }[] = [];
  for (const c of [...ui.controls].sort((a, b) => Number(!!b.dialog) - Number(!!a.dialog))) {
    let g = groups.find((x) => x.name === c.group);
    if (!g) groups.push((g = { name: c.group, dialog: !!c.dialog, items: [] }));
    g.items.push(c);
  }

  const [template, setTemplate] = useState<string | null>(null);
  const applyTemplate = (t: DemoTemplate) => {
    actions.replace(t.values);
    set({ offline: !!t.app?.offline, sessionExpired: !!t.app?.sessionExpired, latency: t.app?.latency ?? 700 });
    if (t.newInstructor) { reset(true); navigate('/'); }
    setTemplate(t.id);
  };

  const body: ReactNode = (
    <div className="demo-panel">
      <button
        type="button"
        className="demo-panel__theme"
        aria-label={settings.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        title="Toggle dark mode"
        onClick={() => set({ theme: settings.theme === 'dark' ? 'light' : 'dark' })}
      >
        {settings.theme === 'dark' ? <Sun aria-hidden /> : <Moon aria-hidden />}
      </button>
      <button type="button" className="demo-panel__fab" aria-expanded={ui.open} aria-controls="demo-panel" onClick={() => actions.setOpen(!ui.open)}>
        <FlaskConical aria-hidden /> Demo
      </button>
      {ui.open && (
        <section className="demo-panel__sheet" id="demo-panel" aria-label="Demo controls">
          <header className="demo-panel__header">
            <strong>Demo</strong>
            <label className="demo-panel__check demo-panel__check--outline" title="Outline the part of the screen that a state changes">
              <input type="checkbox" checked={ui.outline} onChange={(e) => actions.setOutline(e.target.checked)} />
              <ScanLine aria-hidden /> Focus outline
            </label>
            <button type="button" aria-label="Close demo" className="demo-panel__close" onClick={() => actions.setOpen(false)}><X aria-hidden /></button>
          </header>

          <fieldset className="demo-panel__group">
            <legend>Templates</legend>
            <div className="demo-panel__chips">
              {DEMO_TEMPLATES.map((t) => (
                <button key={t.id} type="button" className="demo-panel__chip" aria-pressed={template === t.id} title={t.hint} onClick={() => applyTemplate(t)}>{t.label}</button>
              ))}
            </div>
            <p className="demo-panel__hint">{DEMO_TEMPLATES.find((t) => t.id === template)?.hint ?? 'Pick a template, then adjust the states below.'}</p>
          </fieldset>

          {groups.length === 0 && <p className="demo-panel__hint">Nothing on this screen has extra states.</p>}
          {groups.map((g) => (
            <fieldset className="demo-panel__group" key={g.name}>
              <legend>{g.dialog ? `Open dialog · ${g.name}` : g.name}</legend>
              {g.items.map((def) => (
                <Row key={def.id} def={def} value={values[def.id] ?? def.options[0].value} onChange={(v) => actions.setValue(def.id, v)} />
              ))}
            </fieldset>
          ))}

          <fieldset className="demo-panel__group">
            <legend>App</legend>
            <label className="demo-panel__check"><input type="checkbox" checked={settings.offline} onChange={(e) => set({ offline: e.target.checked })} /><span>Offline</span></label>
            <label className="demo-panel__check"><input type="checkbox" checked={settings.sessionExpired} onChange={(e) => set({ sessionExpired: e.target.checked })} /><span>Session expired</span></label>
            <label className="demo-panel__check"><input type="checkbox" checked={settings.newCourseSample} onChange={(e) => set({ newCourseSample: e.target.checked })} /><span>New course starts with sample data</span></label>
            <div className="demo-panel__field"><span id="dp-latency">Latency</span>
              <Select id="dp-latency-s" labelledBy="dp-latency" value={String(settings.latency)} options={[{ value: '0', label: 'None' }, { value: '700', label: 'Normal' }, { value: '2500', label: 'Slow' }]} onChange={(v) => set({ latency: Number(v) })} />
            </div>
          </fieldset>

          <details className="demo-panel__group demo-panel__more">
            <summary>Design system modes</summary>
            {([
              ['Brand', 'brand', [['default', 'Default'], ['red-brand', 'Red brand']]],
              ['Radius', 'radius', [['default', 'Default'], ['none-radius', 'None radius']]],
              ['Font', 'font', [['default', 'Inter'], ['new-font', 'New font (mono)']]],
            ] as const).map(([label, key, opts]) => (
              <div className="demo-panel__field" key={key}><span id={`dp-${key}`}>{label}</span>
                <Select id={`dp-${key}-s`} labelledBy={`dp-${key}`} value={String(settings[key])} options={opts.map(([value, l]) => ({ value, label: l }))} onChange={(v) => set({ [key]: v } as Partial<PrototypeSettings>)} />
              </div>
            ))}
          </details>

          <fieldset className="demo-panel__group">
            <legend>Data</legend>
            {course && (
              <button type="button" className="demo-panel__btn" onClick={() => updateCourse(course.id, sampleCourse())}>Fill this course with sample data</button>
            )}
            <button type="button" className="demo-panel__btn" onClick={() => { reset(); navigate('/'); }}>Reset sample courses</button>
            <button type="button" className="demo-panel__btn" onClick={() => { reset(true); navigate('/'); }}>New instructor (no courses)</button>
            <button type="button" className="demo-panel__btn" onClick={() => { actions.reset(); setTemplate(null); set({ offline: false, sessionExpired: false }); }}>Reset all demo states</button>
          </fieldset>
        </section>
      )}
      {ui.open && ui.outline && focusDef && <FocusOutline def={focusDef} />}
    </div>
  );
  return createPortal(body, host);
}
