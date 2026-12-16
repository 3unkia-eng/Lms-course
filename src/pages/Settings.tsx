import { usePrototype, type ThemeMode } from '../data/prototype';
import { useDemoControl, failOption } from '../data/demo';
import { cx } from '../lib/cx';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AppShell } from '../components/composite';
import { Avatar, Button, Card, Input, Tabs, Toggle } from '../components/core';
import { useToast } from '../app/toast';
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
  const { settings, set } = usePrototype();
  const [params, setParams] = useSearchParams();
  const tab = (TABS.includes(params.get('tab') as Tab) ? params.get('tab') : 'profile') as Tab;
  const setTab = (t: Tab) => setParams(t === 'profile' ? {} : { tab: t }, { replace: true });

  const [name, setName] = useState('Sanaz Kiani');
  const [email, setEmail] = useState('sanaz@academy.io');
  const [headline, setHeadline] = useState('Product designer and design systems teacher');
  const [bio, setBio] = useState('I teach UI design, prototyping and design systems to beginners and working designers.');
  const [language, setLanguage] = useState('English');
  const [notify, setNotify] = useState<Record<string, boolean>>({ enroll: true, messages: true, reviews: true, payouts: true, digest: false });
  const [method, setMethod] = useState('bank');
  const [account, setAccount] = useState('DE89 3704 0044 0532 0130 00');
  const [schedule, setSchedule] = useState('biweekly');

  const nameError = name.trim() ? undefined : 'Enter your name';
  const emailError = /^\S+@\S+\.\S+$/.test(email) ? undefined : 'Enter an email like name@example.com';
  const saveResult = useDemoControl({ id: 'settings.save', group: 'Settings', label: 'Saving changes', target: '#settings-panel', options: failOption('Fails (error toast)', true) });
  const save = (what: string) => (saveResult === 'fails'
    ? toast.show({ tone: 'error', message: `Couldn’t save ${what.toLowerCase()}. Try again.` })
    : toast.show({ tone: 'success', message: `${what} saved.` }));

  return (
    <AppShell title="Profile & settings" subtitle="Your public profile, notifications, payouts and appearance." breadcrumb={[{ label: 'Home', to: '/' }, { label: 'Settings' }]}>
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
            <form className="stack" onSubmit={(e) => { e.preventDefault(); if (!nameError && !emailError) save('Profile'); }}>
              <div className="settings-avatar">
                <Avatar name={name || 'S K'} />
                <Button appearance="outlined" intent="neutral" onClick={() => toast.show({ tone: 'info', message: 'Photo upload opens your files in the real product.' })}>Change photo</Button>
              </div>
              <div className="field-row">
                <Input label="Full name" value={name} onChange={setName} error={nameError} />
                <Input label="Email" value={email} onChange={setEmail} error={emailError} />
              </div>
              <Input label="Headline" value={headline} onChange={setHeadline} maxLength={80} />
              <Input label="Bio" value={bio} onChange={setBio} multiline maxLength={300} />
              <Input label="Teaching language" value={language} onChange={setLanguage} options={LANGUAGES.map((l) => ({ value: l, label: l }))} />
              <div className="form-actions">
                <Button type="submit" disabled={!!nameError || !!emailError}>Save changes</Button>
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
            <Card title="Theme" description="Choose how Academy looks. System follows your device setting.">
              <div className="theme-grid" role="radiogroup" aria-label="Theme">
                {THEMES.map((t) => (
                  <button
                    key={t.value}
                    type="button"
                    role="radio"
                    aria-checked={settings.themeMode === t.value}
                    className={cx('theme-card', settings.themeMode === t.value && 'theme-card--selected')}
                    onClick={() => set({ themeMode: t.value })}
                  >
                    <span className={cx('theme-card__preview', `theme-card__preview--${t.value}`)} aria-hidden>
                      <span className="theme-card__side" /><span className="theme-card__main"><i /><i /></span>
                    </span>
                    <span className="theme-card__row"><span className="theme-card__radio" aria-hidden /><span className="theme-card__label">{t.label}</span></span>
                  </button>
                ))}
              </div>
              {settings.themeMode === 'system' && <p className="settings-row__desc">Your device is using {settings.theme} mode right now.</p>}
            </Card>
            <Card title="Text size" description="Make text larger or smaller across the whole site.">
              <div className="stack">
                <Tabs<TextSize>
                  label="Text size"
                  appearance="segmented"
                  value={settings.textSize}
                  onChange={(v) => set({ textSize: v })}
                  items={[{ value: 'small', label: 'Small' }, { value: 'default', label: 'Default' }, { value: 'large', label: 'Large' }]}
                />
                <div className="text-preview">
                  <span className="text-preview__title">Introduction to UI Design</span>
                  <span className="settings-row__desc">This is how course titles and descriptions will look at the size you picked.</span>
                </div>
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
            <form className="stack" onSubmit={(e) => { e.preventDefault(); if (account.trim()) save('Payout settings'); }}>
              <Input label="Method" value={method} onChange={setMethod} options={[{ value: 'bank', label: 'Bank transfer (IBAN)' }, { value: 'paypal', label: 'PayPal' }]} />
              <Input label={method === 'bank' ? 'IBAN' : 'PayPal email'} value={account} onChange={setAccount} error={account.trim() ? undefined : 'This field is required'} />
              <Input label="Schedule" value={schedule} onChange={setSchedule} options={[{ value: 'biweekly', label: 'Every 2 weeks' }, { value: 'monthly', label: 'Monthly' }, { value: 'manual', label: 'Only when I withdraw' }]} />
              <div className="form-actions">
                <Button type="submit" disabled={!account.trim()}>Save payout settings</Button>
              </div>
            </form>
          </Card>
        )}
      </div>
    </AppShell>
  );
}
