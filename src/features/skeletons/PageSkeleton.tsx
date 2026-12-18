import { useEffect, useState, type ReactNode } from 'react';
import { Skeleton } from '../../components/core';
import { usePrototype } from '../../data/prototype';
import { useDemoControl } from '../../data/demo';
import './PageSkeleton.css';

/**
 * Page loading states (UX doc: skeletons, never blank). Every page mirrors its Figma layout with the
 * Skeleton core component (Figma 263:1946). Shown on first load of a page and with `?scenario=loading`.
 */
export type SkeletonKind =
  | 'dashboard' | 'schedule' | 'editor' | 'students' | 'student' | 'messages' | 'analytics'
  | 'earnings' | 'settings' | 'notifications' | 'course' | 'published';

/** Which skeleton a route shows. Courses has its own table skeleton (CourseGridStates). */
export function skeletonFor(pathname: string): SkeletonKind | null {
  if (pathname === '/') return 'dashboard';
  if (pathname === '/schedule') return 'schedule';
  if (/^\/courses\/[^/]+\/(basic|details|sessions|preview)$/.test(pathname)) return 'editor';
  if (/^\/courses\/[^/]+\/published$/.test(pathname)) return 'published';
  if (/^\/courses\/[^/]+$/.test(pathname) && pathname !== '/courses/new') return 'course';
  if (pathname === '/students') return 'students';
  if (/^\/students\/[^/]+$/.test(pathname)) return 'student';
  if (pathname === '/messages') return 'messages';
  if (pathname === '/analytics') return 'analytics';
  if (pathname === '/earnings') return 'earnings';
  if (pathname === '/settings') return 'settings';
  if (pathname === '/notifications') return 'notifications';
  return null;
}

let lastKind: SkeletonKind | null = null;

/** True while the page is "loading": always with scenario=loading, otherwise a short beat when the page changes. */
export function usePageLoading(kind: SkeletonKind | null): boolean {
  const { settings } = usePrototype();
  const forced = useDemoControl({
    id: 'page',
    group: 'This page',
    label: 'Whole page',
    target: '#main',
    options: [{ value: 'normal', label: 'Normal' }, { value: 'loading', label: 'Loading (skeleton)' }],
  }, !!kind) === 'loading';
  const [loading, setLoading] = useState(() => !!kind && (forced || lastKind !== kind));
  useEffect(() => {
    if (!kind) return;
    if (forced) { setLoading(true); return; }
    if (lastKind === kind) { setLoading(false); return; }
    setLoading(true);
    const t = window.setTimeout(() => { lastKind = kind; setLoading(false); }, Math.min(settings.latency, 600));
    return () => window.clearTimeout(t);
  }, [kind, forced, settings.latency]);
  return !!kind && loading;
}

const sz = (n: number) => `calc(var(--spacing-1) * ${n})`;

export function SkCard({ children, className = '' }: { children?: ReactNode; className?: string }) {
  return <div className={`lms-card sk-card ${className}`}>{children}</div>;
}
export function SkHead({ w = '40%' }: { w?: string }) {
  return <div className="sk-head"><Skeleton width={w} /><Skeleton width="60%" /></div>;
}
function SkTabs({ n = 4, segmented = true }: { n?: number; segmented?: boolean }) {
  return (
    <div className={segmented ? 'sk-tabs sk-tabs--segmented' : 'sk-tabs'}>
      {Array.from({ length: n }, (_, i) => <Skeleton key={i} shape="block" width={sz(24)} height={sz(10)} />)}
    </div>
  );
}
export function SkStats({ n = 4 }: { n?: number }) {
  return (
    <div className={n === 3 ? "stats-grid stats-grid--3" : "stats-grid"}>
      {Array.from({ length: n }, (_, i) => (
        <SkCard key={i}><Skeleton width="50%" /><Skeleton width="35%" height={sz(8)} /><Skeleton width="70%" /></SkCard>
      ))}
    </div>
  );
}
export function SkTable({ rows = 6, cols = 5, lead = true }: { rows?: number; cols?: number; lead?: boolean }) {
  return (
    <div className="sk-table">
      <div className="sk-table__row sk-table__row--head">{Array.from({ length: cols }, (_, c) => <Skeleton key={c} width={c === 0 ? '40%' : '50%'} />)}</div>
      {Array.from({ length: rows }, (_, r) => (
        <div key={r} className="sk-table__row">
          {Array.from({ length: cols }, (_, c) => (
            <div key={c} className="sk-table__cell">
              {c === 0 && lead && <Skeleton shape="circle" width={sz(8)} height={sz(8)} />}
              <Skeleton width={c === 0 ? '60%' : '50%'} />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
function SkRows({ n = 5 }: { n?: number }) {
  return (
    <div className="sk-rows">
      {Array.from({ length: n }, (_, i) => (
        <div key={i} className="sk-rows__item">
          <Skeleton shape="circle" width={sz(10)} height={sz(10)} />
          <div className="sk-rows__text"><Skeleton width="45%" /><Skeleton width="75%" /></div>
        </div>
      ))}
    </div>
  );
}
export const Chart = () => <SkCard><SkHead /><Skeleton shape="block" height={sz(48)} /></SkCard>;

export function PageSkeleton({ kind }: { kind: SkeletonKind }) {
  let body: ReactNode;
  switch (kind) {
    case 'dashboard':
      body = (
        <>
          <SkStats />
          <div className="dashboard-overview">
            <div className="dashboard-overview__main"><Chart /><SkCard className="sk-card--grow"><SkHead /><SkTable rows={4} cols={4} /></SkCard></div>
            <div className="dashboard-overview__side"><SkCard><SkHead /><Skeleton shape="block" height={sz(32)} /></SkCard><SkCard className="sk-card--grow"><SkHead /><SkRows n={3} /></SkCard></div>
          </div>
        </>
      );
      break;
    case 'schedule':
      body = <><div className="sk-filters"><div className="sk-rows__text"><Skeleton width={sz(40)} /><Skeleton width={sz(64)} /></div><Skeleton shape="block" width={sz(42)} height={sz(12)} /></div><SkCard className="sk-card--grow"><SkHead /><div className="sk-grid-7">{Array.from({ length: 35 }, (_, i) => <Skeleton key={i} shape="block" height={sz(16)} />)}</div></SkCard></>;
      break;
    case 'editor':
      body = (
        <div className="editor-layout">
          <div className="editor-layout__main">
            <SkTabs n={4} segmented={false} />
            <SkCard><SkHead /><Skeleton shape="block" height={sz(10)} /><Skeleton shape="block" height={sz(10)} /><Skeleton shape="block" height={sz(24)} /></SkCard>
            <SkCard><SkHead /><Skeleton shape="block" height={sz(32)} /></SkCard>
          </div>
          <div className="editor-layout__aside"><SkCard><SkHead /><SkRows n={4} /><Skeleton shape="block" height={sz(10)} /></SkCard></div>
        </div>
      );
      break;
    case 'students':
      body = <><SkStats /><div className="sk-filters"><SkTabs n={4} /><Skeleton shape="block" width={sz(64)} height={sz(10)} /></div><SkCard className="sk-card--grow"><SkTable rows={7} cols={5} /></SkCard></>;
      break;
    case 'student':
      body = <><SkCard><div className="sk-rows__item"><Skeleton shape="circle" width={sz(16)} height={sz(16)} /><div className="sk-rows__text"><Skeleton width="30%" /><Skeleton width="50%" /></div></div></SkCard><SkStats n={3} /><SkCard className="sk-card--grow"><SkHead /><SkTable rows={4} cols={4} lead={false} /></SkCard></>;
      break;
    case 'messages':
      body = (
        <div className="sk-inbox">
          <div className="sk-inbox__list"><Skeleton shape="block" height={sz(10)} /><SkRows n={6} /></div>
          <div className="sk-inbox__thread"><SkHead /><Skeleton shape="block" height={sz(16)} width="70%" /><Skeleton shape="block" height={sz(12)} width="55%" /><Skeleton shape="block" height={sz(16)} width="65%" /></div>
        </div>
      );
      break;
    case 'analytics':
      body = <><SkStats /><div className="dashboard-overview"><div className="dashboard-overview__main"><Chart /><SkCard className="sk-card--grow"><SkHead /><SkTable rows={5} cols={5} lead={false} /></SkCard></div><div className="dashboard-overview__side"><SkCard><SkHead /><Skeleton shape="block" height={sz(32)} /></SkCard><SkCard className="sk-card--grow"><SkHead /><Skeleton shape="block" height={sz(32)} /></SkCard></div></div></>;
      break;
    case 'earnings':
      body = <><div className="split split--even earnings-top"><Chart /><Chart /></div><SkCard className="sk-card--grow"><SkHead /><SkTable rows={5} cols={5} lead={false} /></SkCard></>;
      break;
    case 'settings':
      body = <><SkTabs n={5} segmented={false} /><SkCard><SkHead /><div className="sk-form">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} shape="block" height={sz(10)} />)}</div></SkCard></>;
      break;
    case 'notifications':
      body = <><SkTabs n={2} /><SkCard className="sk-card--grow"><SkRows n={7} /></SkCard></>;
      break;
    case 'course':
      body = <><SkCard><div className="sk-hero"><Skeleton shape="block" width={sz(48)} height={sz(32)} /><div className="sk-hero__text"><Skeleton width="50%" height={sz(8)} /><Skeleton /><Skeleton width="80%" /></div></div></SkCard><SkCard className="sk-card--grow"><SkHead /><SkRows n={4} /></SkCard></>;
      break;
    case 'published':
      body = <SkCard className="sk-card--narrow"><Skeleton shape="circle" width={sz(16)} height={sz(16)} /><Skeleton width="50%" height={sz(8)} /><Skeleton width="70%" /><Skeleton shape="block" height={sz(10)} /></SkCard>;
      break;
  }
  return <div className="page-skeleton" aria-busy="true" aria-label="Loading page">{body}<span className="visually-hidden" role="status">Loading…</span></div>;
}
