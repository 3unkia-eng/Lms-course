import { useEffect, useState, type ReactNode } from 'react';
import { Menu, X } from 'lucide-react';
import { ChevronLeft } from '../../icons';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { usePrototype } from '../../../data/prototype';
import { useToast } from '../../../app/toast';
import { Alert, Avatar, Button, Dialog, type Crumb } from '../../core';
import { PageHeader } from '../PageHeader/PageHeader';
import { Sidebar } from '../Sidebar/Sidebar';
import { Topbar } from '../Topbar/Topbar';
import './AppShell.css';

/**
 * App shell: Sidebar + Topbar on desktop (Figma 1440 frames), mobile header
 * + drawer below 1024 (Figma 📱 Mobile · 375). Also hosts the global edge
 * cases: offline banner (U3) and session-expired dialog (U4).
 */
export interface AppShellProps {
  title: string;
  subtitle?: ReactNode;
  /** Shorter title for the mobile header */
  mobileTitle?: string;
  mobileSubtitle?: string;
  status?: ReactNode;
  showSearch?: boolean;
  /** Mobile header back target. Without it the header shows a menu button. */
  back?: string;
  children: ReactNode;
  /** Centered narrow content (Publish success) */
  narrow?: boolean;
  /** Page header breadcrumb (Figma: Home > … > current page). Defaults to Home > title. */
  breadcrumb?: Crumb[];
  /** Page header actions (right side), e.g. New course */
  actions?: ReactNode;
  /** Intercepts breadcrumb, sidebar and mobile back links (return false to cancel), e.g. leave-confirmation inside the wizard */
  onNavigate?: (to: string) => boolean | void;
}

export function AppShell({
  title, subtitle, mobileTitle, mobileSubtitle, status, showSearch = true, back, children, narrow, breadcrumb, actions, onNavigate,
}: AppShellProps) {
  const [drawer, setDrawer] = useState(false);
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

  return (
    <div className="app-shell">
      <div className="app-shell__sidebar"><Sidebar guard={onNavigate} /></div>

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
          <Topbar showSearch={showSearch} />
        </div>

        <header className="app-shell__mobile-header">
          {back ? (
            <Link to={back} className="app-shell__mobile-btn" aria-label="Back" onClick={(e) => { if (onNavigate?.(back) === false) e.preventDefault(); }}><ChevronLeft aria-hidden /></Link>
          ) : (
            <button type="button" className="app-shell__mobile-btn" aria-label="Open menu" onClick={() => setDrawer(true)}>
              <Menu aria-hidden />
            </button>
          )}
          <div className="app-shell__mobile-heading">
            <h1 className="app-shell__mobile-title">{mobileTitle ?? title}</h1>
            {(mobileSubtitle || status) && (
              <p className="app-shell__mobile-subtitle">{mobileSubtitle}{status}</p>
            )}
          </div>
          <Avatar name="Sanaz Kiani" size="sm" />
        </header>

        <main className={narrow ? 'app-shell__content app-shell__content--narrow' : 'app-shell__content'} id="main">
          <div className="app-shell__page-header">
            <PageHeader
              title={title}
              breadcrumb={breadcrumb ?? [{ label: 'Home', to: '/' }, { label: title }]}
              description={subtitle}
              status={status}
              actions={actions}
              onNavigate={onNavigate}
            />
          </div>
          {settings.offline && (
            <Alert
              tone="warning"
              title="You're offline"
              description="Changes are saved on this device and will sync when you're back online."
            />
          )}
          {children}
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
