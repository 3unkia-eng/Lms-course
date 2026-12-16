import { useEffect, useRef, useState } from 'react';

/**
 * Keeps an element mounted while its exit animation plays.
 * Returns `mounted` (render it) and `state` ('open' | 'closed') for a data-state attribute.
 * The wait is read from --motion-duration-overlay, so reduced motion (0ms) unmounts at once.
 */
export function usePresence(open: boolean) {
  const [mounted, setMounted] = useState(open);
  const [state, setState] = useState<'open' | 'closed'>(open ? 'open' : 'closed');
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => {
    window.clearTimeout(timer.current);
    if (open) {
      setMounted(true);
      // next frame so the browser paints the "from" state first
      const raf = requestAnimationFrame(() => setState('open'));
      return () => cancelAnimationFrame(raf);
    }
    setState('closed');
    const raw = getComputedStyle(document.documentElement).getPropertyValue('--motion-duration-overlay').trim();
    const ms = raw.endsWith('ms') ? parseFloat(raw) : raw.endsWith('s') ? parseFloat(raw) * 1000 : 0;
    if (!ms) setMounted(false);
    else timer.current = window.setTimeout(() => setMounted(false), ms);
    return () => window.clearTimeout(timer.current);
  }, [open]);
  return { mounted: open || mounted, state: open ? state : 'closed' } as const;
}
