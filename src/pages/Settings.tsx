import { usePrototype, type ThemeMode } from '../data/prototype';
import { useDemoControl, failOption } from '../data/demo';
import { cx } from '../lib/cx';
import { useRef, useState } from 'react';
import { Camera } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { AppShell } from '../components/composite';
import { Avatar, Button, Card, Input, RadioGroup, Tabs, Toggle } from '../components/core';
import { useToast } from '../app/toast';
import { saveProfile, savePayout, setOwnPhoto, useOwnPhoto, usePayout, useProfile } from '../data/profilePhoto';
import { LANGUAGES } from '../data/types';
import './pages.css';
import './pages-extra.css';

/**
 * Profile & settings (opened from Sidebar › Open profile and the account menu). Tabs: Profile,
 * Notifications, Payouts. `?tab=` picks the tab. Saving shows a toast; data is not persisted.
 */
type Tab = 'profile' | 'notifications' | 'payouts' | 'appearance';
const TABS: Tab[] = ['profile', 'notifications', 'payouts', 'appearance'];

type TextSize = 'small' | 'default' | 'large';
const THEMES: { value: ThemeMode; label: string }[] = [{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }, { value: 'system', label: 'System' }];

const NOTIFY = [
  { key: 'enroll', title: 'New enrollments', desc: 'When a student joins one of your courses' },
  { key: 'messages', title: 'Messages', desc: 'When a student sends you a message' },
  { key: 'reviews', title: 'Reviews', desc: 'When a student rates or reviews a course' },
  { key: 'payouts', title: 'Payouts', desc: 'When a payout is sent or fails' },
  { key: 'digest', title: 'Weekly summary', desc: 'A short email every Monday with your numbers' },
] as const;

export default function Settings() {
  const toast = useToast();
  const fileInput = useRef<HTMLInputElement>(null);
  const photo = useOwnPhoto();
  const { settings, set } = usePrototype();
  const [params, setParams] = useSearchParams();
  const tab = (TABS.includes(params.get('tab') as Tab) ? params.get('tab') : 'profile') as Tab;
  const setTab = (t: Tab) => setParams(t === 'profile' ? {} : { tab: t }, { replace: true });

  const saved = useProfile();
  const [name, setName] = useState(saved.name);
  const [email, setEmail] = useState(saved.email);
  const [headline, setHeadline] = useState(saved.headline);
  const [bio, setBio] = useState(saved.bio);
  const [language, setLanguage] = useState(saved.language);
  const profileDirty = name.trim() !== saved.name || email.trim() !== saved.email || headline.trim() !== saved.headline || bio.trim() !== saved.bio || language !== saved.language;
  const [notify, setNotify] = useState<Record<string, boolean>>({ enroll: true, messages: true, reviews: true, payouts: true, digest: false });
  const savedPayout = usePayout();
  const [method, setMethod] = useState(savedPayout.method);
  const [account, setAccount] = useState(savedPayout.account);
  const [schedule, setSchedule] = useState(savedPayout.schedule);
  const payoutDirty = method !== savedPayout.method || account.trim() !== savedPayout.account || schedule !== savedPayout.schedule;

  const nameError = name.trim() ? undefined : 'Enter your name';
  const emailError = /^\S+@\S+\.\S+$/.test(email) ? undefined : 'Enter an email like name@example.com';
  const saveResult = useDemoControl({ id: 'settings.save', group: 'Settings', label: 'Saving changes', target: '#settings-panel', options: failOption('Fails (error toast)') });
  const save = (what: string) => (saveResult === 'fails'
    ? toast.show({ tone: 'error', message: `Couldn’t save ${what.toLowerCase()}. Try again.` })
    : toast.show({ tone: 'success', message: `${what} saved.` }));

  return (
    <AppShell title="Profile & settings" breadcrumb={[{ label: 'Home', to: '/' }, { label: 'Settings' }]}>
      <Tabs<Tab>
        label="Settings sections"
        value={tab}
        onChange={setTab}
        panelId="settings-panel"
        items={[{ value: 'profile', label: 'Profile' }, { value: 'notifications', label: 'Notifications' }, { value: 'payouts', label: 'Payouts' }, { value: 'appearance', label: 'Appearance' }]}
      />
      <div id="settings-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="settings-card">
        {tab === 'profile' && (
          <Card title="Profile" description="Students see this on your course pages.">
            <form className="stack" onSubmit={(e) => { e.preventDefault(); if (profileDirty && !nameError && !emailError) { if (saveResult !== 'fails') saveProfile({ name, email, headline, bio, language }); save('Profile'); } }}>
              <div className="settings-avatar">
                <span className="settings-avatar__frame">
                  <Avatar name={name || 'S K'} src={photo} size="lg" />
                  <button type="button" className="settings-avatar__camera" aria-label="Change profile photo" onClick={() => fileInput.current?.click()}><Camera aria-hidden /></button>
                  <input ref={fileInput} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) setOwnPhoto(f).then(() => toast.show({ tone: 'success', message: 'Profile photo updated.' }), () => toast.show({ tone: 'error', message: 'Couldn’t use that image. Try another file.' })); e.target.value = ''; }} />
                </span>
              </div>
              <div className="field-row">
                <Input label="Full name" value={name} onChange={setName} error={nameError} />
                <Input label="Email" value={email} onChange={setEmail} error={emailError} />
              </div>
              <Input label="Headline" value={headline} onChange={setHeadline} maxLength={80} />
              <Input label="Bio" value={bio} onChange={setBio} multiline maxLength={300} />
              <Input label="Teaching language" value={language} onChange={setLanguage} options={LANGUAGES.map((l) => ({ value: l, label: l }))} />
              <div className="form-actions">
                <Button type="submit" disabled={!profileDirty || !!nameError || !!emailError}>Save changes</Button>
              </div>
            </form>
          </Card>
        )}
        {tab === 'notifications' && (
          <Card title="Email notifications" description="Choose what we email you about.">
            <div>
              {NOTIFY.map((n) => (
                <div key={n.key} className="settings-row">
                  <span className="settings-row__text">
                    <span className="settings-row__title" id={`notify-${n.key}`}>{n.title}</span>
                    <span className="settings-row__desc" id={`notify-${n.key}-desc`}>{n.desc}</span>
                  </span>
                  <Toggle
                    label={n.title}
                    describedBy={`notify-${n.key}-desc`}
                    checked={notify[n.key]}
                    onChange={(v) => { setNotify((s) => ({ ...s, [n.key]: v })); toast.show({ tone: 'success', message: `${n.title} emails ${v ? 'on' : 'off'}.` }); }}
                  />
                </div>
              ))}
            </div>
          </Card>
        )}
        {tab === 'appearance' && (
          <div className="stack settings-appearance">
            <Card title="Theme">
              <div className="theme-picker" role="radiogroup" aria-label="Theme">
                {THEMES.map((t) => (
                  <button
                    key={t.value}
                    type="button"
                    role="radio"
                    aria-checked={settings.themeMode === t.value}
                    className={cx('theme-tile', settings.themeMode === t.value && 'theme-tile--selected')}
                    onClick={() => set({ themeMode: t.value })}
                  >
                    <span className={cx('theme-tile__preview', `theme-tile__preview--${t.value}`)} aria-hidden>
                      <span className="theme-tile__card">
                        <i /><i />
                      </span>
                    </span>
                    <span className="theme-tile__label">{t.label}</span>
                  </button>
                ))}
              </div>
              <p className="settings-row__desc">Your device is using {window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'} mode right now.</p>
            </Card>
            <Card title="Text size">
              <div className="stack">
                <RadioGroup<TextSize>
                  label="Text size"
                  value={settings.textSize}
                  onChange={(v) => set({ textSize: v })}
                  options={[{ value: 'small', label: 'Small' }, { value: 'default', label: 'Default' }, { value: 'large', label: 'Large' }]}
                />
              </div>
            </Card>
            <Card title="Display" description="Fine-tune how much is shown and how it moves.">
              <div>
                <div className="settings-row">
                  <span className="settings-row__text">
                    <span className="settings-row__title">Reduce motion</span>
                    <span className="settings-row__desc" id="display-motion-desc">Limit animations and transitions</span>
                  </span>
                  <Toggle label="Reduce motion" describedBy="display-motion-desc" checked={settings.reduceMotion} onChange={(v) => set({ reduceMotion: v })} />
                </div>
                <div className="settings-row">
                  <span className="settings-row__text">
                    <span className="settings-row__title">Compact lists</span>
                    <span className="settings-row__desc" id="display-compact-desc">Show more rows in tables and course lists</span>
                  </span>
                  <Toggle label="Compact lists" describedBy="display-compact-desc" checked={settings.compactLists} onChange={(v) => set({ compactLists: v })} />
                </div>
              </div>
            </Card>
          </div>
        )}
        {tab === 'payouts' && (
          <Card title="Payout method" description="Where we send your earnings.">
            <form className="stack" onSubmit={(e) => { e.preventDefault(); if (payoutDirty && account.trim()) { if (saveResult !== 'fails') savePayout({ method, account, schedule }); save('Payout settings'); } }}>
              <Input label="Method" value={method} onChange={setMethod} options={[{ value: 'bank', label: 'Bank transfer (IBAN)' }, { value: 'paypal', label: 'PayPal' }]} />
              <Input label={method === 'bank' ? 'IBAN' : 'PayPal email'} value={account} onChange={setAccount} error={account.trim() ? undefined : 'This field is required'} />
              <Input label="Schedule" value={schedule} onChange={setSchedule} options={[{ value: 'biweekly', label: 'Every 2 weeks' }, { value: 'monthly', label: 'Monthly' }, { value: 'manual', label: 'Only when I withdraw' }]} />
              <div className="form-actions">
                <Button type="submit" disabled={!payoutDirty || !account.trim()}>Save payout settings</Button>
              </div>
            </form>
          </Card>
        )}
      </div>
    </AppShell>
  );
}
