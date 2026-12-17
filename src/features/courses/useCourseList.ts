import { useCallback, useEffect, useState } from 'react';
import { usePrototype } from '../../data/prototype';
import { useDemoControl } from '../../data/demo';

/**
 * Simulates fetching the courses list so Loading, Empty and Load error states can be shown from the
 * Demo panel (UX doc: skeletons, never blank; error with Retry). `error-once`: the first load fails, Retry works.
 */
export function useCourseList() {
  const { settings } = usePrototype();
  const mode = useDemoControl({
    id: 'courses.list',
    group: 'Courses list',
    label: 'Course list',
    options: [
      { value: 'normal', label: 'Normal' },
      { value: 'loading', label: 'Loading' },
      { value: 'empty', label: 'Empty' },
      { value: 'error', label: 'Error (Retry keeps failing)' },
      { value: 'error-once', label: 'Error (Retry works)' },
    ],
  });
  const [state, setState] = useState<'loading' | 'error' | 'ready'>('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (mode === 'loading') {
      setState('loading');
      return;
    }
    setState('loading');
    const t = window.setTimeout(() => {
      setState(mode === 'error' || (mode === 'error-once' && attempt === 0) ? 'error' : 'ready');
    }, settings.latency);
    return () => window.clearTimeout(t);
  }, [mode, settings.latency, attempt]);

  const retry = useCallback(() => setAttempt((a) => a + 1), []);
  return { state, retry, empty: mode === 'empty' };
}
