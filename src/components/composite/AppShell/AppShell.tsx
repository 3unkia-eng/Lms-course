import { useEffect, useState, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { usePrototype } from '../../../data/prototype';
import { useDemoControl } from '../../../data/demo';
import { useToast } from '../../../app/toast';
import { Alert, Button, Dialog, type Crumb } from '../../core';
import { PageHeader } from '../PageHeader/PageHeader';
import { Sidebar } from '../Sidebar/Sidebar';
import { Topbar } from '../Topbar/Topbar';
import { PageSkeleton, skeletonFor, usePageLoading } from '../../../features/skeletons/PageSkeleton';
import './AppShell.css';

/**
 * App shell: Sidebar + Topbar on desktop (Figma 1440 frames); below 1024 the same Topbar with a menu
 * button that opens the drawer (Figma 📱 768 / 375). The breadcrumb lives in the Topbar (2026-12-06). Also hosts the global edge
 * cases: offline banner (U3) and session-expired dialog (U4).
 */
export interface AppShellProps {
  title: string;
  subtitle?: ReactNode;
  /** Show the title as a visible heading in the page header (Dashboard) */
  showTitle?: boolean;
  /** @deprecated The mobile Topbar shows the last breadcrumb item (Figma 2026-12-06). Kept so callers compile. */
  mobileTitle?: string;
  /** Page header description below 1024 (defaults to subtitle) */
  mobileSubtitle?: string;
  status?: ReactNode;
  showSearch?: boolean;
  /** @deprecated Mobile now uses the menu button + in-page Back buttons (Figma 2026-12-06). Kept so callers compile. */
  back?: string;
  children: ReactNode;
  /** Centered narrow content (Publish success) */
  narrow?: boolean;
  /** Topbar breadcrumb (Figma: Home > … > current page). Defaults to Home > title. */
  breadcrumb?: Crumb[];
  /** Page header actions (right side), e.g. New course */
  actions?: ReactNode;
  /** Intercepts breadcrumb, sidebar and mobile back links (return false to cancel), e.g. leave-confirmation inside the wizard */
  onNavigate?: (to: string) => boolean | void;
}

const COLLAPSED_KEY = 'lms-sidebar-collapsed';
/** The user's choice is remembered; first visit is expanded so new instructors see the labels. */
function readCollapsed(): boolean {
  try { return localStorage.getItem(COLLAPSED_KEY) === '1'; } catch { return false; }
}

export function AppShell({
  title, subtitle, showTitle, mobileSubtitle, status, showSearch = true, children, narrow, breadcrumb, actions, onNavigate,
}: AppShellProps) {
  const [drawer, setDrawer] = useState(false);
  const [savedCollapsed, setSavedCollapsed] = useState(readCollapsed);
  const sidebarDemo = useDemoControl({
    id: 'sidebar.mode',
    group: 'Layout',
    label: 'Sidebar',
    target: '.app-shell__sidebar',
    options: [{ value: 'saved', label: "As the user left it (default: expanded)" }, { value: 'expanded', label: 'Expanded' }, { value: 'collapsed', label: 'Collapsed (icons only)' }],
  });
  const collapsed = sidebarDemo === 'saved' ? savedCollapsed : sidebarDemo === 'collapsed';
  const toggleCollapsed = () => setSavedCollapsed((c) => {
    const next = sidebarDemo === 'saved' ? !c : sidebarDemo !== 'collapsed';
    try { localStorage.setItem(COLLAPSED_KEY, next ? '1' : '0'); } catch { /* ignore */ }
    return next;
  });
  const { settings, set } = usePrototype();
  const toast = useToast();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => {
    setDrawer(false);
  }, [pathname]);
  useEffect(() => {
    document.title = `${title} · Academy`;
  }, [title]);

  const [wasOffline, setWasOffline] = useState(settings.offline);
  useEffect(() => {
    if (wasOffline && !settings.offline) toast.show({ tone: 'success', message: 'Back online. All changes synced.' });
    setWasOffline(settings.offline);
  }, [settings.offline]);

  const skKind = skeletonFor(pathname);
  const loading = usePageLoading(skKind);
  const crumbs = breadcrumb ?? [{ label: 'Home', to: '/' }, { label: title }];
  return (
    <div className="app-shell">
      <div className="app-shell__sidebar"><Sidebar guard={onNavigate} collapsed={collapsed} onToggleCollapsed={toggleCollapsed} /></div>

      {drawer && (
        <div className="app-shell__drawer" role="dialog" aria-modal="true" aria-label="Main menu">
          <button type="button" className="app-shell__scrim" aria-label="Close menu" onClick={() => setDrawer(false)} />
          <div className="app-shell__drawer-panel">
            <button type="button" className="app-shell__drawer-close" aria-label="Close menu" onClick={() => setDrawer(false)}>
              <X aria-hidden />
            </button>
            <Sidebar onNavigate={() => setDrawer(false)} guard={onNavigate} />
          </div>
        </div>
      )}

      <div className="app-shell__main">
        <div className="app-shell__topbar">
          <Topbar showSearch={showSearch} breadcrumb={crumbs} onNavigate={onNavigate} onMenu={() => setDrawer(true)} />
        </div>

        <main className={narrow ? 'app-shell__content app-shell__content--narrow' : 'app-shell__content'} id="main">
          <h1 className="visually-hidden">{title}</h1>
          <div className="app-shell__page-header">
            <PageHeader
              heading={showTitle ? title : undefined}
              description={subtitle}
              mobileDescription={mobileSubtitle}
              status={status}
              actions={actions}
            />
          </div>
          {settings.offline && (
            <Alert
              tone="warning"
              title="You're offline"
              description="Changes are saved on this device and will sync when you're back online."
            />
          )}
          {loading && skKind ? <PageSkeleton kind={skKind} /> : children}
        </main>
      </div>

      <Dialog
        open={settings.sessionExpired}
        title="Your session has expired"
        dismissible={false}
        actions={
          <>
            <Button
              fullWidth
              onClick={() => {
                set({ sessionExpired: false });
                toast.show({ tone: 'success', message: 'Signed in again. Your draft is safe.' });
              }}
            >
              Sign in again
            </Button>
            <Button
              fullWidth
              appearance="outlined"
              intent="neutral"
              onClick={() => {
                set({ sessionExpired: false });
                navigate('/');
              }}
            >
              Go to dashboard
            </Button>
          </>
        }
      >
        For your security we signed you out. Your draft is saved, and you'll come back to this step.
      </Dialog>
    </div>
  );
}
