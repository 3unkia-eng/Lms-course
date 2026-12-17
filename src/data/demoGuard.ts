/**
 * The public site always shows the normal Figma data. Anything the Demo panel changes (emptied courses,
 * offline, latency, brand/radius/font modes) is saved in localStorage, so a visit WITHOUT `?panel=on`
 * clears it first. Opening the site with `?panel=on` marks the browser as "touched by the demo".
 */
const DIRTY = 'lms-demo:dirty';
const CLEANED = 'lms-demo:cleaned:v2';
const COURSES = 'lms-prototype:courses:v4';
const SETTINGS = 'lms-prototype:settings:v1';
const DEMO_SETTINGS = ['offline', 'sessionExpired', 'latency', 'brand', 'radius', 'font', 'newCourseSample'];

export function demoOn(): boolean {
  const q = new URLSearchParams(window.location.search || window.location.hash.split('?')[1] || '');
  return q.get('panel') === 'on';
}

export function cleanDemoState(): void {
  try {
    if (demoOn()) { localStorage.setItem(DIRTY, '1'); return; }
    // First load of this version also cleans: earlier builds showed the panel to everyone.
    if (localStorage.getItem(DIRTY) !== '1' && localStorage.getItem(CLEANED) === '1') return;
    localStorage.removeItem(COURSES);
    const saved = JSON.parse(localStorage.getItem(SETTINGS) ?? '{}');
    for (const k of DEMO_SETTINGS) delete saved[k];
    localStorage.setItem(SETTINGS, JSON.stringify(saved));
    localStorage.removeItem(DIRTY);
    localStorage.setItem(CLEANED, '1');
  } catch { /* storage blocked */ }
}
