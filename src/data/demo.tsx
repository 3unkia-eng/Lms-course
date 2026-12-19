import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

/**
 * Demo system (moderator tooling, not product UI).
 *
 * Every screen, section or dialog that has states worth showing registers a "control" while it is
 * mounted (`useDemoControl`). The Demo panel lists only the controls that are on screen right now,
 * so a dialog's settings appear only while that dialog is open. Controls are independent, so any
 * number of states can be active at once. Rules live in Agent.md §11.
 */
export interface DemoOption {
  value: string;
  label: string;
  /** No Figma design exists for this state yet (shown in the panel, listed in docs/demo-state-gaps.md) */
  gap?: boolean;
}

export interface DemoControlDef {
  id: string;
  /** Heading in the panel, e.g. "Students" or "Publish dialog" */
  group: string;
  label: string;
  /** First option is the default ("normal") */
  options: DemoOption[];
  /** Part of an open dialog: listed first in the panel */
  dialog?: boolean;
  /** CSS selector of the region the focus outline marks. Default: [data-demo-region~="<id>"] */
  target?: string;
}

type Values = Record<string, string>;

interface Registered { def: DemoControlDef; order: number }

interface Actions {
  setValue: (id: string, value: string) => void;
  register: (def: DemoControlDef) => () => void;
  setOpen: (open: boolean) => void;
  setOutline: (on: boolean) => void;
  reset: () => void;
  /** Replace every control value at once (templates) */
  replace: (values: Values) => void;
  highlight: (id: string | null) => void;
}

interface Ui {
  open: boolean;
  outline: boolean;
  /** Control whose region the focus outline marks (last changed, or the one under the pointer) */
  focusId: string | null;
  controls: DemoControlDef[];
}

const ValuesContext = createContext<Values>({});
const ActionsContext = createContext<Actions | null>(null);
const UiContext = createContext<Ui | null>(null);

const UI_KEY = 'lms-demo:ui:v1';

/** `?scenario=` presets for test scripts, plus `?demo=id:value,id:value` for any control. */
const SCENARIOS: Record<string, Values> = {
  loading: { page: 'loading', 'courses.list': 'loading' },
  'load-error': { 'courses.list': 'error-once' },
  'publish-fails': { 'publish.result': 'fails' },
  'upload-fails': { 'cover.upload': 'fails', 'session.upload': 'fails' },
};

function initialValues(): Values {
  const params = new URLSearchParams(window.location.search || window.location.hash.split('?')[1] || '');
  const out: Values = { ...(SCENARIOS[params.get('scenario') ?? ''] ?? {}) };
  for (const pair of (params.get('demo') ?? '').split(',')) {
    const [id, value] = pair.split(':');
    if (id && value) out[id] = value;
  }
  return out;
}

function initialUi(): { open: boolean; outline: boolean } {
  try {
    const saved = JSON.parse(localStorage.getItem(UI_KEY) ?? '{}');
    return { open: !!saved.open, outline: saved.outline !== false };
  } catch {
    return { open: false, outline: true };
  }
}

export function DemoProvider({ children }: { children: ReactNode }) {
  const [values, setValues] = useState<Values>(initialValues);
  const [ui, setUi] = useState(initialUi);
  const [registry, setRegistry] = useState<Record<string, Registered & { count: number }>>({});
  const [changedId, setChangedId] = useState<string | null>(null);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const order = useRef(0);

  useEffect(() => {
    try { localStorage.setItem(UI_KEY, JSON.stringify(ui)); } catch { /* ignore */ }
  }, [ui]);

  const register = useCallback((def: DemoControlDef) => {
    setRegistry((r) => {
      const cur = r[def.id];
      return { ...r, [def.id]: { def, order: cur?.order ?? order.current++, count: (cur?.count ?? 0) + 1 } };
    });
    return () => setRegistry((r) => {
      const cur = r[def.id];
      if (!cur) return r;
      const next = { ...r };
      if (cur.count <= 1) delete next[def.id]; else next[def.id] = { ...cur, count: cur.count - 1 };
      return next;
    });
  }, []);

  const actions = useMemo<Actions>(() => ({
    register,
    setValue: (id, value) => { setValues((v) => ({ ...v, [id]: value })); setChangedId(id); },
    setOpen: (open) => setUi((u) => ({ ...u, open })),
    setOutline: (outline) => setUi((u) => ({ ...u, outline })),
    reset: () => { setValues({}); setChangedId(null); },
    replace: (next) => { setValues(next); setChangedId(null); },
    highlight: setHoverId,
  }), [register]);

  const controls = useMemo(
    () => Object.values(registry).sort((a, b) => a.order - b.order).map((r) => r.def),
    [registry],
  );
  // The outline follows a control only while that control is still on screen.
  const focusCandidate = hoverId ?? changedId;
  const focusId = focusCandidate && controls.some((c) => c.id === focusCandidate) ? focusCandidate : null;
  const uiValue = useMemo<Ui>(() => ({ open: ui.open, outline: ui.outline, focusId, controls }), [ui, focusId, controls]);

  return (
    <ActionsContext.Provider value={actions}>
      <ValuesContext.Provider value={values}>
        <UiContext.Provider value={uiValue}>{children}</UiContext.Provider>
      </ValuesContext.Provider>
    </ActionsContext.Provider>
  );
}

/**
 * Register a control while `enabled` and the component is mounted; returns its current value
 * (the first option when untouched or not enabled).
 */
export function useDemoControl(def: DemoControlDef, enabled = true): string {
  const actions = useContext(ActionsContext);
  const values = useContext(ValuesContext);
  if (!actions) throw new Error('useDemoControl must be used inside <DemoProvider>');
  const key = JSON.stringify(def);
  const latest = useRef(def);
  latest.current = def;
  useEffect(() => {
    if (!enabled) return;
    return actions.register(latest.current);
  }, [enabled, key, actions]);
  const first = def.options[0].value;
  const v = values[def.id];
  return enabled && v !== undefined && def.options.some((o) => o.value === v) ? v : first;
}

export function useDemoActions(): Actions {
  const a = useContext(ActionsContext);
  if (!a) throw new Error('useDemoActions must be used inside <DemoProvider>');
  return a;
}
export function useDemoValues(): Values { return useContext(ValuesContext); }
export function useDemoUi(): Ui {
  const u = useContext(UiContext);
  if (!u) throw new Error('useDemoUi must be used inside <DemoProvider>');
  return u;
}

/** Shorthand for an on/off failure control: the first option is the working one. */
export const failOption = (label: string, gap = false): DemoOption[] => [
  { value: 'normal', label: 'Works' },
  { value: 'fails', label, gap },
];

/** Ready-made combinations shown as chips at the top of the panel (Figma: Demo · Panel open with templates). */
export interface DemoTemplate {
  id: string;
  label: string;
  hint: string;
  values: Values;
  app?: { offline?: boolean; sessionExpired?: boolean; latency?: number; /** connection drops and returns on its own */ flaky?: boolean };
  /** Toast shown when the template is applied (for states that only show up after an action) */
  notice?: string;
  /** Start from an account with no courses */
  newInstructor?: boolean;
}
const REGIONS = ['dashboard.content', 'students.list', 'student.content', 'messages.inbox', 'notifications.list', 'schedule.grid', 'analytics.content', 'course.content', 'earnings.charts', 'earnings.payouts'];
const allRegions = (value: string): Values => Object.fromEntries([...REGIONS, 'courses.list'].map((id) => [id, value]));
/** Ordered for presenting: the first ones tell the best story. */
export const DEMO_TEMPLATES: DemoTemplate[] = [
  { id: 'new', label: 'New instructor', hint: 'No courses, no students, empty pages', values: allRegions('empty'), newInstructor: true },
  { id: 'loading', label: 'Everything loading', hint: 'Every section shows its loading skeleton', values: allRegions('loading') },
  { id: 'server', label: 'Server trouble', hint: 'Every section fails to load, Retry keeps failing', values: allRegions('error') },
  { id: 'flaky', label: 'Flaky network', hint: 'Connection drops and returns every few seconds, slow responses', values: {}, app: { offline: true, latency: 2500, flaky: true } },
  { id: 'expired', label: 'Session expired', hint: 'Signed-out dialog over the page', values: {}, app: { sessionExpired: true } },
  { id: 'actions', label: 'Actions fail', hint: 'Delete, send, save, publish and uploads fail', values: { 'courses.delete': 'fails', 'messages.send': 'fails', 'settings.save': 'fails', 'publish.result': 'fails', 'cover.upload': 'fails', 'session.upload': 'fails', 'editor.save': 'fails', 'player.video': 'fails' }, notice: 'Actions now fail. Try deleting a course, sending a message or saving settings.' },
];
