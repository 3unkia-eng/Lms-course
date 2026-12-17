import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react';
import type { Course, Session } from './types';
import { blankCourse, seedCourses, uid } from './seed';

/**
 * Course store. In-memory + localStorage so a test participant can reload
 * and keep their draft (UX doc F6). Prototype only: no backend.
 */
/** v3 (2026-11-25): everyone starts again from the six Figma courses (Step 02 · Courses, 250:2185). */
const STORAGE_KEY = 'lms-prototype:courses:v4';

type Action =
  | { type: 'set'; courses: Course[] }
  | { type: 'add'; course: Course }
  | { type: 'update'; id: string; patch: Partial<Course> }
  | { type: 'remove'; id: string };

function reducer(state: Course[], action: Action): Course[] {
  switch (action.type) {
    case 'set':
      return action.courses;
    case 'add':
      return [action.course, ...state];
    case 'update':
      return state.map((c) => (c.id === action.id ? { ...c, ...action.patch, updatedAt: Date.now() } : c));
    case 'remove':
      return state.filter((c) => c.id !== action.id);
  }
}

function load(): Course[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as Course[];
  } catch {
    /* storage blocked: fall back to seed */
  }
  return seedCourses();
}

interface StoreValue {
  courses: Course[];
  getCourse: (id: string | undefined) => Course | undefined;
  createCourse: (initial?: Partial<Course>) => Course;
  updateCourse: (id: string, patch: Partial<Course>) => void;
  removeCourse: (id: string) => void;
  addSession: (id: string, s: Omit<Session, 'id'>) => string;
  updateSession: (id: string, sessionId: string, patch: Partial<Session>) => void;
  removeSession: (id: string, sessionId: string) => void;
  moveSession: (id: string, sessionId: string, dir: -1 | 1) => void;
  reorderSession: (id: string, sessionId: string, toIndex: number) => void;
  reset: (empty?: boolean) => void;
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [courses, dispatch] = useReducer(reducer, undefined, load);

  useEffect(() => {
    try {
      // Object URLs (blob:) die on reload; keep the file name. Data URLs (uploaded covers) are kept.
      const clean = courses.map((c) => (c.cover?.url?.startsWith('blob:') ? { ...c, cover: { fileName: c.cover.fileName } } : c));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
    } catch {
      /* ignore */
    }
  }, [courses]);

  const getCourse = useCallback((id: string | undefined) => courses.find((c) => c.id === id), [courses]);

  const createCourse = useCallback((initial?: Partial<Course>) => {
    const c = { ...blankCourse(), ...initial };
    dispatch({ type: 'add', course: c });
    return c;
  }, []);

  const updateCourse = useCallback((id: string, patch: Partial<Course>) => dispatch({ type: 'update', id, patch }), []);
  const removeCourse = useCallback((id: string) => dispatch({ type: 'remove', id }), []);

  const withSessions = useCallback(
    (id: string, fn: (s: Session[]) => Session[]) => {
      const c = courses.find((x) => x.id === id);
      if (c) dispatch({ type: 'update', id, patch: { sessions: fn(c.sessions) } });
    },
    [courses],
  );

  const value = useMemo<StoreValue>(
    () => ({
      courses,
      getCourse,
      createCourse,
      updateCourse,
      removeCourse,
      addSession: (id, s) => { const sid = uid('s'); withSessions(id, (list) => [...list, { ...s, id: sid }]); return sid; },
      updateSession: (id, sid, patch) => withSessions(id, (list) => list.map((s) => (s.id === sid ? { ...s, ...patch } : s))),
      removeSession: (id, sid) => withSessions(id, (list) => list.filter((s) => s.id !== sid)),
      moveSession: (id, sid, dir) =>
        withSessions(id, (list) => {
          const i = list.findIndex((s) => s.id === sid);
          const j = i + dir;
          if (i < 0 || j < 0 || j >= list.length) return list;
          const next = [...list];
          [next[i], next[j]] = [next[j], next[i]];
          return next;
        }),
      reorderSession: (id, sid, to) =>
        withSessions(id, (list) => {
          const i = list.findIndex((s) => s.id === sid);
          if (i < 0 || to < 0 || to >= list.length || to === i) return list;
          const next = [...list];
          const [item] = next.splice(i, 1);
          next.splice(to, 0, item);
          return next;
        }),
      reset: (empty) => dispatch({ type: 'set', courses: empty ? [] : seedCourses() }),
    }),
    [courses, getCourse, createCourse, updateCourse, removeCourse, withSessions],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>');
  return ctx;
}
