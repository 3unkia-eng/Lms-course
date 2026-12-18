/**
 * The Demo button is visible on the main link (`?panel=off` hides it). Whatever the panel changes
 * (emptied courses, offline, latency, brand/radius/font modes) is saved in localStorage, so the panel
 * marks the browser as "touched by the demo" when it is first opened. A NEW browser session (new tab or
 * window) that was not asked for a demo via the URL starts clean, so nobody lands in leftover demo state.
 * Reloading within the same session keeps what the person set up.
 */
const DIRTY = 'lms-demo:dirty';
const SESSION = 'lms-demo:session';
const COURSES = 'lms-prototype:courses:v4';
const SETTINGS = 'lms-prototype:settings:v1';
const DEMO_SETTINGS = ['offline', 'sessionExpired', 'latency', 'brand', 'radius', 'font', 'newCourseSample'];

function params(): URLSearchParams {
  return new URLSearchParams(window.location.search || window.location.hash.split('?')[1] || '');
}

/** The URL itself asks for demo state (?panel=on, ?scenario=, ?demo=) */
export function demoOn(): boolean {
  const q = params();
  return q.get('panel') === 'on' || q.has('scenario') || q.has('demo');
}

/** Floating Demo button is shown unless `?panel=off` */
export function panelVisible(): boolean {
  return params().get('panel') !== 'off';
}

/** Called when the panel is opened: from now on the next fresh session must clean up. */
export function markDemoDirty(): void {
  try { localStorage.setItem(DIRTY, '1'); } catch { /* storage blocked */ }
}

export function cleanDemoState(): void {
  try {
    if (demoOn()) { markDemoDirty(); sessionStorage.setItem(SESSION, '1'); return; }
    if (sessionStorage.getItem(SESSION) === '1') return; // same session: keep the demo setup
    sessionStorage.setItem(SESSION, '1');
    if (localStorage.getItem(DIRTY) !== '1') return;
    localStorage.removeItem(COURSES);
    const saved = JSON.parse(localStorage.getItem(SETTINGS) ?? '{}');
    for (const k of DEMO_SETTINGS) delete saved[k];
    localStorage.setItem(SETTINGS, JSON.stringify(saved));
    localStorage.removeItem(DIRTY);
  } catch { /* storage blocked */ }
}
