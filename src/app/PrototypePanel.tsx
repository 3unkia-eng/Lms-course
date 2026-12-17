import { Select } from '../components/core/Select/Select';
import { useState } from 'react';
import { FlaskConical, Moon, Sun, X } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { usePrototype, type PrototypeSettings } from '../data/prototype';
import { useStore } from '../data/store';
import { sampleCourse } from '../data/seed';
import './PrototypePanel.css';

/**
 * Moderator panel (not part of the product UI). Switch design-system modes
 * and simulate the UI states / edge cases from the UX doc during a test.
 * Hidden unless the URL has `?panel=on` (the public site shows no prototype UI; light/dark lives in Settings).
 */
export function PrototypePanel() {
  const { settings, set, resetSettings } = usePrototype();
  const { reset, getCourse, updateCourse } = useStore();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const hidden = new URLSearchParams(window.location.search || window.location.hash.split('?')[1] || '').get('panel') !== 'on';
  if (hidden) return null;

  const courseId = pathname.match(/^\/courses\/([^/]+)\/(basic|details|sessions|preview)/)?.[1];
  const course = getCourse(courseId);

  const toggle = (key: keyof PrototypeSettings, label: string) => (
    <label className="proto-panel__check">
      <input type="checkbox" checked={Boolean(settings[key])} onChange={(e) => set({ [key]: e.target.checked } as Partial<PrototypeSettings>)} />
      {label}
    </label>
  );

  return (
    <div className="proto-panel">
      <button
        type="button"
        className="proto-panel__theme"
        aria-label={settings.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        title="Toggle dark mode"
        onClick={() => set({ theme: settings.theme === 'dark' ? 'light' : 'dark' })}
      >
        {settings.theme === 'dark' ? <Sun aria-hidden /> : <Moon aria-hidden />}
      </button>
      <button type="button" className="proto-panel__fab" aria-expanded={open} aria-controls="proto-panel" onClick={() => setOpen(!open)}>
        <FlaskConical aria-hidden /> Prototype
      </button>
      {open && (
        <section className="proto-panel__sheet" id="proto-panel" aria-label="Prototype controls">
          <header className="proto-panel__header">
            <strong>Prototype controls</strong>
            <button type="button" aria-label="Close prototype controls" className="proto-panel__close" onClick={() => setOpen(false)}><X aria-hidden /></button>
          </header>

          <fieldset className="proto-panel__group">
            <legend>Design system modes</legend>
            <div className="proto-panel__field"><span id="pp-theme">Theme</span>
              <Select id="pp-theme-s" labelledBy="pp-theme" value={String(settings.theme)} options={[{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }]} onChange={(v) => set({ theme: v as PrototypeSettings['theme'] })} />
            </div>
            <div className="proto-panel__field"><span id="pp-brand">Brand</span>
              <Select id="pp-brand-s" labelledBy="pp-brand" value={String(settings.brand)} options={[{ value: 'default', label: 'Default' }, { value: 'red-brand', label: 'Red brand' }]} onChange={(v) => set({ brand: v as PrototypeSettings['brand'] })} />
            </div>
            <div className="proto-panel__field"><span id="pp-radius">Radius</span>
              <Select id="pp-radius-s" labelledBy="pp-radius" value={String(settings.radius)} options={[{ value: 'default', label: 'Default' }, { value: 'none-radius', label: 'None radius' }]} onChange={(v) => set({ radius: v as PrototypeSettings['radius'] })} />
            </div>
            <div className="proto-panel__field"><span id="pp-font">Font</span>
              <Select id="pp-font-s" labelledBy="pp-font" value={String(settings.font)} options={[{ value: 'default', label: 'Inter' }, { value: 'new-font', label: 'New font (mono)' }]} onChange={(v) => set({ font: v as PrototypeSettings['font'] })} />
            </div>
          </fieldset>

          <fieldset className="proto-panel__group">
            <legend>States &amp; edge cases</legend>
            <div className="proto-panel__field"><span id="pp-course-list">Course list</span>
              <Select id="pp-course-list-s" labelledBy="pp-course-list" value={String(settings.listState)} options={[{ value: 'ready', label: 'Loads normally' }, { value: 'loading', label: 'Stays loading' }, { value: 'error', label: 'Fails first time' }]} onChange={(v) => set({ listState: v as PrototypeSettings['listState'] })} />
            </div>
            <div className="proto-panel__field"><span id="pp-latency">Latency</span>
              <Select id="pp-latency-s" labelledBy="pp-latency" value={String(settings.latency)} options={[{ value: '0', label: 'None' }, { value: '700', label: 'Normal' }, { value: '2500', label: 'Slow' }]} onChange={(v) => set({ latency: Number(v) })} />
            </div>
            {toggle('offline', 'Offline')}
            {toggle('sessionExpired', 'Session expired')}
            {toggle('publishFails', 'Publish fails')}
            {toggle('uploadFails', 'Cover upload fails')}
            {toggle('newCourseSample', 'New course starts with sample data')}
          </fieldset>

          <fieldset className="proto-panel__group">
            <legend>Data</legend>
            {course && (
              <button type="button" className="proto-panel__btn" onClick={() => updateCourse(course.id, sampleCourse())}>
                Fill this course with sample data
              </button>
            )}
            <button type="button" className="proto-panel__btn" onClick={() => { reset(); navigate('/'); }}>Reset sample courses</button>
            <button type="button" className="proto-panel__btn" onClick={() => { reset(true); navigate('/'); }}>New instructor (no courses)</button>
            <button type="button" className="proto-panel__btn" onClick={resetSettings}>Reset simulations</button>
          </fieldset>
        </section>
      )}
    </div>
  );
}
