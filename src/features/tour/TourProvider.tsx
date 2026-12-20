import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Check, Sparkles } from 'lucide-react';
import { Button, Dialog } from '../../components/core';
import { demoOn } from '../../data/demoGuard';
import { useStore } from '../../data/store';
import { useStartCourse } from '../../pages/Dashboard';
import { TourCoachmark } from './TourCoachmark';
import { TOUR_STEPS } from './steps';
import './tour.css';

/**
 * Welcome message + guided tour of the main flow.
 *  - The welcome dialog shows once, on the first visit to the Dashboard (remembered in localStorage).
 *  - "Start tour" walks through New course → details → sessions → publish with coachmarks (Back / Next / close),
 *    then a congratulations message. It can be restarted from the account menu and from the Demo panel.
 */
type Phase = 'idle' | 'welcome' | 'step' | 'done';

interface TourApi {
  phase: Phase;
  /** Jump straight into step 1 (account menu, Demo panel) */
  start: () => void;
  /** Show the welcome message again (Demo panel) */
  showWelcome: () => void;
  stop: () => void;
}

const Ctx = createContext<TourApi | null>(null);
const KEY = 'lms-tour:v1';

function seen(): boolean {
  try { return localStorage.getItem(KEY) !== null; } catch { return true; }
}
function remember(v: 'done' | 'skipped' | 'later') {
  try { localStorage.setItem(KEY, v); } catch { /* storage blocked */ }
}

export function useTour(): TourApi {
  const c = useContext(Ctx);
  if (!c) throw new Error('useTour must be used inside <TourProvider>');
  return c;
}

export function TourProvider({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<Phase>('idle');
  const [index, setIndex] = useState(0);
  const courseId = useRef<string | null>(null);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { courses, removeCourse } = useStore();
  const startCourse = useStartCourse();

  // First visit: welcome on the Dashboard (not when the URL asks for a demo scenario, so test links stay untouched).
  useEffect(() => {
    if (phase !== 'idle' || pathname !== '/' || seen() || demoOn()) return;
    const t = window.setTimeout(() => setPhase('welcome'), 700);
    return () => window.clearTimeout(t);
  }, [phase, pathname]);

  const stop = useCallback((how: 'done' | 'skipped' | 'later' = 'skipped') => {
    remember(how);
    setPhase('idle');
    setIndex(0);
  }, []);

  const begin = useCallback(() => {
    courseId.current = null;
    setIndex(0);
    setPhase('step');
    if (window.location.hash.replace(/^#/, '').split('?')[0] !== '/') navigate('/');
  }, [navigate]);

  const showWelcome = useCallback(() => {
    setPhase('welcome');
    setIndex(0);
    navigate('/');
  }, [navigate]);

  const go = useCallback((next: number) => {
    const from = TOUR_STEPS[index];
    // Leaving the Dashboard step with Next opens the new draft (the same thing New course does).
    if (from.id === 'new-course' && next > index) {
      startCourse(); // the draft id is picked up from the route below
    }
    if (next < index && TOUR_STEPS[next].id === 'new-course') navigate('/');
    setIndex(next);
  }, [index, startCourse, navigate]);

  // Remember which draft the tour opened, so Resume and Back work and an empty one can be cleaned up.
  useEffect(() => {
    const m = pathname.match(/^\/courses\/([^/]+)\/(basic|details|sessions|preview)$/);
    if (phase === 'step' && m && !courseId.current) courseId.current = m[1];
  }, [pathname, phase]);

  const finish = useCallback(() => {
    // An untouched draft that only the tour created is removed; one with content stays as a real draft.
    const c = courses.find((x) => x.id === courseId.current);
    if (c && c.status === 'draft' && !c.title.trim() && !c.sessions.length) removeCourse(c.id);
    remember('done');
    setPhase('done');
    navigate('/');
  }, [courses, removeCourse, navigate]);

  const api = useMemo<TourApi>(() => ({ phase, start: begin, showWelcome, stop: () => stop('skipped') }), [phase, begin, showWelcome, stop]);

  const step = TOUR_STEPS[index];
  const onRoute = phase === 'step' && step.route.test(pathname);
  const resume = () => {
    if (step.id === 'new-course') navigate('/');
    else if (courseId.current) navigate(`/courses/${courseId.current}/basic`);
    else begin();
  };

  return (
    <Ctx.Provider value={api}>
      {children}

      <Dialog
        open={phase === 'welcome'}
        title="Welcome to your LMS"
        onClose={() => stop('later')}
        actions={
          <>
            <Button fullWidth leadingIcon={<Sparkles />} onClick={begin}>Start tour</Button>
            <Button fullWidth appearance="outlined" intent="neutral" onClick={() => stop('later')}>Maybe later</Button>
          </>
        }
      >
        <div className="tour-welcome">
          <p>Take a two-minute walk through your first course. We point at each part, you stay in control.</p>
          <ol className="tour-welcome__list">
            {TOUR_STEPS.map((s, i) => (
              <li key={s.id}><span className="tour-welcome__num" aria-hidden>{i + 1}</span>{s.title}</li>
            ))}
          </ol>
          <p className="tour-welcome__hint">You can restart the tour any time from the account menu.</p>
        </div>
      </Dialog>

      <Dialog
        open={phase === 'done'}
        title="You’re all set!"
        onClose={() => setPhase('idle')}
        actions={
          <>
            <Button fullWidth onClick={() => { setPhase('idle'); startCourse(); }}>Create my first course</Button>
            <Button fullWidth appearance="outlined" intent="neutral" onClick={() => setPhase('idle')}>Back to dashboard</Button>
          </>
        }
      >
        <div className="tour-done">
          <Confetti active={phase === 'done'} />
          <span className="tour-done__badge" aria-hidden><Check /></span>
          <p>Congratulations, you know the whole way from a new course to a published one. Now try it for real.</p>
        </div>
      </Dialog>

      {phase === 'step' && (
        <TourCoachmark
          step={step}
          index={index}
          total={TOUR_STEPS.length}
          onRoute={onRoute}
          onBack={() => go(index - 1)}
          onNext={() => (index === TOUR_STEPS.length - 1 ? finish() : go(index + 1))}
          onClose={() => stop('skipped')}
          onResume={resume}
        />
      )}
    </Ctx.Provider>
  );
}

const PIECES = 28;
function Confetti({ active }: { active: boolean }) {
  if (!active) return null;
  return (
    <span className="tour-confetti" aria-hidden>
      {Array.from({ length: PIECES }, (_, i) => (
        <i key={i} className={`tour-confetti__piece tour-confetti__piece--${i % 4}`} style={{ '--i': i } as React.CSSProperties} />
      ))}
    </span>
  );
}
