export type CourseStatus = 'draft' | 'published' | 'archived';
export type SessionType = 'video' | 'article' | 'quiz' | 'live';
export type CoverIcon = 'layers' | 'lightbulb' | 'play' | 'type' | 'palette' | 'sparkles' | 'book';
export type WizardStep = 'basic' | 'details' | 'sessions' | 'preview';

/** Uploaded lesson content (prototype keeps only the file's name and size, not the file) */
export interface SessionFile {
  name: string;
  /** bytes */
  size: number;
  kind: 'video' | 'pdf';
  /** Video length read from the file's metadata */
  seconds?: number;
  /** PDF page count read from the file */
  pages?: number;
  /** Video: a small still (data URL) taken from the file, shown in session lists */
  thumb?: string;
}

/** One quiz question: the question text, two to four answers and the index of the right one */
export interface QuizQuestion {
  text: string;
  options: string[];
  correct: number;
}

export interface Session {
  id: string;
  title: string;
  type: SessionType;
  /** minutes. Never typed by the instructor: read from the video, estimated from the PDF, or a default for live/quiz. */
  duration: number;
  freePreview: boolean;
  file?: SessionFile;
  /** Live sessions only: local date and start time, `YYYY-MM-DDTHH:mm` */
  startsAt?: string;
  /** Quiz sessions only: the questions the instructor wrote */
  questions?: QuizQuestion[];
}

export interface Cover {
  fileName: string;
  /** Uploaded image as a data URL (prototype only, kept in localStorage) */
  url?: string;
}

export interface Course {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  level: string;
  language: string;
  tags: string;
  description: string;
  outcomes: string;
  requirements: string;
  cover: Cover | null;
  coverIcon: CoverIcon;
  isFree: boolean;
  price: string;
  sessions: Session[];
  status: CourseStatus;
  students: number;
  lastStep: WizardStep;
  updatedAt: number;
  publishedAt?: number;
}

export const CATEGORIES = ['Design', 'Research', 'Animation', 'Development', 'Business', 'Marketing', 'Photography'];
export const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];
export const LANGUAGES = ['English', 'Persian', 'German', 'French', 'Spanish'];
export const SESSION_TYPES: { value: SessionType; label: string }[] = [
  { value: 'video', label: 'Video' },
  { value: 'article', label: 'Article' },
  { value: 'quiz', label: 'Quiz' },
  { value: 'live', label: 'Live session' },
];

export const STEPS: { key: WizardStep; title: string; description: string }[] = [
  { key: 'basic', title: 'Basic info', description: 'Title & category' },
  { key: 'details', title: 'Course details', description: 'Description & cover' },
  { key: 'sessions', title: 'Sessions', description: 'Add lessons' },
  { key: 'preview', title: 'Review & publish', description: 'Preview & go live' },
];
