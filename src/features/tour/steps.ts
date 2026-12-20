/**
 * Guided tour of the main flow (New course → details → sessions → publish).
 * Code-only feature (no Figma frame yet): built from Dialog, Button, IconButton and existing tokens.
 */
export interface TourStep {
  id: string;
  /** Route the step lives on (hash route pathname) */
  route: RegExp;
  /** CSS selector of the part of the screen the step points at (first visible match) */
  target: string;
  title: string;
  body: string;
}

const EDITOR = /^\/courses\/[^/]+\/(basic|details|sessions|preview)$/;

export const TOUR_STEPS: TourStep[] = [
  {
    id: 'new-course',
    route: /^\/$/,
    target: '[data-tour="new-course"]',
    title: 'Start with New course',
    body: 'Every course begins here. Press Next and we open a fresh draft for you.',
  },
  {
    id: 'basic',
    route: EDITOR,
    target: '#section-basic',
    title: 'Basic info',
    body: 'Give the course a title, a category, a level and a short description. Required fields are marked.',
  },
  {
    id: 'details',
    route: EDITOR,
    target: '#section-details',
    title: 'Course details',
    body: 'Add a cover image and choose the price, or make the course free.',
  },
  {
    id: 'sessions',
    route: EDITOR,
    target: '#section-sessions',
    title: 'Add sessions',
    body: 'Press Add session, drop a video file and we fill in the title and length. Add as many sessions as you need.',
  },
  {
    id: 'publish',
    route: EDITOR,
    target: '[data-tour="publish"]',
    title: 'Publish',
    body: 'When the checklist is complete, press Publish course. Students can enroll right away and you can keep editing.',
  },
];
