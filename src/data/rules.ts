import type { Course, CourseStatus, Session } from './types';

/** Business rules from the UX strategy doc (section 10, acceptance criteria). */
export const TITLE_MIN = 5;
export const TITLE_MAX = 80;
export const SUBTITLE_MAX = 120;
export const DESCRIPTION_MAX = 500;
export const MIN_SESSIONS = 1; // Sani 2026-12-06: single-session courses are valid
export const COVER_MAX_MB = 5;
export const COVER_TYPES = ['image/png', 'image/jpeg', 'image/webp'];

export type BasicErrors = Partial<Record<'title' | 'category' | 'level', string>>;

export function validateBasic(c: Course): BasicErrors {
  const errors: BasicErrors = {};
  const len = c.title.trim().length;
  if (len < TITLE_MIN || len > TITLE_MAX) errors.title = `Course title must be ${TITLE_MIN}–${TITLE_MAX} characters`;
  if (!c.category) errors.category = 'Choose a category to continue';
  if (!c.level) errors.level = 'Choose a level to continue';
  return errors;
}

export function validateDetails(c: Course): Partial<Record<'price', string>> {
  if (!c.isFree && !(Number(c.price) > 0)) return { price: 'Enter a price or switch to Free' };
  return {};
}

export function totalMinutes(c: Course) {
  return c.sessions.reduce((sum, s) => sum + (Number(s.duration) || 0), 0);
}

export interface CheckItem {
  key: string;
  label: string;
  ok: boolean;
  fix: string;
  step: 'basic' | 'details' | 'sessions';
}

/** Publish checklist (F4): live state of the draft; each unmet item links to its step. */
export function publishChecklist(c: Course): CheckItem[] {
  const missing = Math.max(0, MIN_SESSIONS - c.sessions.length);
  return [
    {
      key: 'basic',
      label: 'Title, category and level',
      ok: Object.keys(validateBasic(c)).length === 0,
      fix: 'Complete the basic info',
      step: 'basic',
    },
    // Two items, so a missing description isn't hidden behind a missing cover.
    {
      key: 'description',
      label: 'Course description',
      // Sani 2026-12-06: no character minimum, the description just can't be empty.
      ok: c.description.trim().length > 0,
      fix: 'Write a course description',
      step: 'details',
    },
    {
      key: 'cover',
      label: 'Cover image',
      ok: !!c.cover,
      fix: 'Add a cover image',
      step: 'details',
    },
    {
      key: 'sessions',
      label: 'At least 1 session',
      ok: missing === 0,
      fix: 'Add a session to publish',
      step: 'sessions',
    },
    {
      key: 'pricing',
      label: c.isFree ? 'Pricing set (Free)' : `Pricing set (${formatPrice(c)})`,
      ok: Object.keys(validateDetails(c)).length === 0,
      fix: 'Enter a price or switch to Free',
      step: 'details',
    },
  ];
}

export function slugify(s: string) {
  const slug = s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-+)|(-+$)/g, '');
  return slug || 'untitled-course';
}

export function formatPrice(c: Course) {
  return c.isFree ? 'Free' : `$${Number(c.price || 0).toFixed(2)}`;
}

/** Course card duration, Figma format: "9h 10m", "5h 05m", "45m". */
export function formatDuration(min: number) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (!h) return `${m}m`;
  return `${h}h ${String(m).padStart(2, '0')}m`;
}

export const STATUS_LABEL: Record<CourseStatus, string> = { draft: 'Draft', published: 'Published', archived: 'Archived' };

export function formatMinutes(min: number) {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}

/** Session content (Figma v3 Add session › File upload): video for Video sessions, PDF for Article sessions */
export const SESSION_FILE_MAX_GB = 2;
export const SESSION_FILE_RULES = {
  video: { accept: 'video/*,.mp4,.mov,.m4v,.webm', exts: ['mp4', 'mov', 'm4v', 'webm'], hint: `MP4, MOV or WebM, up to ${SESSION_FILE_MAX_GB} GB` },
  article: { accept: 'application/pdf,.pdf', exts: ['pdf'], hint: `PDF, up to ${SESSION_FILE_MAX_GB} GB` },
} as const;
/** Reading time used to estimate an article's duration from its PDF pages */
export const MINUTES_PER_PAGE = 2;
/** Planned length of a live session and the estimate for a quiz (no field to type them) */
export const LIVE_MINUTES = 60;
export const QUIZ_MINUTES = 10;

/** 12:30 or 1:05:09 */
export function formatClock(totalSeconds: number) {
  const t = Math.max(0, Math.round(totalSeconds));
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const sec = String(t % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
}

/** "Dec 12 · 18:00" */
export function formatStart(startsAt: string) {
  const d = new Date(startsAt);
  if (Number.isNaN(d.getTime())) return 'Date not set';
  const day = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const time = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  return `${day} · ${time}`;
}

/** The length shown next to a session, by type: video clock time, PDF pages + reading time, live start, quiz estimate */
export function sessionLength(s: Session) {
  if (s.type === 'video') return formatClock(s.file?.seconds ?? s.duration * 60);
  if (s.type === 'article') return s.file?.pages ? `${s.file.pages} ${s.file.pages === 1 ? 'page' : 'pages'} · ${s.duration} min read` : `${s.duration} min read`;
  if (s.type === 'live') return s.startsAt ? formatStart(s.startsAt) : `${s.duration} min`;
  return `about ${s.duration} min`;
}

export function formatBytes(n: number) {
  if (n >= 1024 ** 3) return `${(n / 1024 ** 3).toFixed(1)} GB`;
  if (n >= 1024 ** 2) return `${(n / 1024 ** 2).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(n / 1024))} KB`;
}
