/**
 * Sample data for the pages outside the create-course flow (Students, Messages, Analytics, Earnings,
 * Notifications). Names follow the Figma Recent activity rows; everything is fictional prototype data.
 */
export type StudentStatus = 'active' | 'completed' | 'inactive';

export interface Student {
  id: string;
  name: string;
  email: string;
  course: string;
  progress: number;
  lastActive: string;
  /** Whole days since the last activity (the sample "today" is Dec 3); drives the Last active filter */
  daysAgo: number;
  joined: string;
  status: StudentStatus;
  country: string;
}

export const STUDENTS: Student[] = [
  { id: 'kimiya-kalhor', name: 'Kimiya Kalhor', email: 'kimiya.k@example.com', course: 'Design Systems 101', progress: 100, lastActive: 'Today', daysAgo: 0, joined: 'Sep 12', status: 'completed', country: 'Iran' },
  { id: 'sheida-bakhshi', name: 'Sheida Bakhshi', email: 'sheida.b@example.com', course: 'UX Research Basics', progress: 64, lastActive: 'Today', daysAgo: 0, joined: 'Oct 2', status: 'active', country: 'Germany' },
  { id: 'ali-parsa', name: 'Ali Parsa', email: 'ali.parsa@example.com', course: 'Design Systems 101', progress: 100, lastActive: 'Yesterday', daysAgo: 1, joined: 'Aug 28', status: 'completed', country: 'Iran' },
  { id: 'neda-maleki', name: 'Neda Maleki', email: 'neda.m@example.com', course: 'Design Systems 101', progress: 0, lastActive: 'Nov 30', daysAgo: 3, joined: 'Nov 30', status: 'active', country: 'Canada' },
  { id: 'reza-karimi', name: 'Reza Karimi', email: 'reza.k@example.com', course: 'Advanced Figma Prototyping', progress: 82, lastActive: 'Today', daysAgo: 0, joined: 'Oct 15', status: 'active', country: 'Iran' },
  { id: 'mina-ahmadi', name: 'Mina Ahmadi', email: 'mina.a@example.com', course: 'Typography for Screens', progress: 45, lastActive: 'Dec 1', daysAgo: 2, joined: 'Oct 21', status: 'active', country: 'UK' },
  { id: 'sara-jafari', name: 'Sara Jafari', email: 'sara.j@example.com', course: 'Color Theory Fundamentals', progress: 100, lastActive: 'Nov 18', daysAgo: 15, joined: 'Jul 3', status: 'completed', country: 'Turkey' },
  { id: 'omid-rahimi', name: 'Omid Rahimi', email: 'omid.r@example.com', course: 'Advanced Figma Prototyping', progress: 12, lastActive: 'Oct 29', daysAgo: 35, joined: 'Oct 1', status: 'inactive', country: 'Iran' },
  { id: 'laleh-moradi', name: 'Laleh Moradi', email: 'laleh.m@example.com', course: 'UX Research Basics', progress: 91, lastActive: 'Yesterday', daysAgo: 1, joined: 'Sep 30', status: 'active', country: 'Netherlands' },
  { id: 'arash-nouri', name: 'Arash Nouri', email: 'arash.n@example.com', course: 'Typography for Screens', progress: 30, lastActive: 'Nov 2', daysAgo: 31, joined: 'Sep 18', status: 'inactive', country: 'USA' },
  { id: 'parisa-hosseini', name: 'Parisa Hosseini', email: 'parisa.h@example.com', course: 'Design Systems 101', progress: 57, lastActive: 'Today', daysAgo: 0, joined: 'Nov 6', status: 'active', country: 'Iran' },
  { id: 'kian-sadeghi', name: 'Kian Sadeghi', email: 'kian.s@example.com', course: 'Color Theory Fundamentals', progress: 76, lastActive: 'Dec 2', daysAgo: 1, joined: 'Oct 9', status: 'active', country: 'Sweden' },
];

export interface Enrollment { course: string; progress: number; status: StudentStatus }

/** Extra courses a student is enrolled in besides their first one (so counts differ per student). */
const EXTRA: Record<string, Enrollment[]> = {
  'kimiya-kalhor': [{ course: 'Typography for Screens', progress: 100, status: 'completed' }, { course: 'Color Theory Fundamentals', progress: 48, status: 'active' }],
  'sheida-bakhshi': [{ course: 'Design Systems 101', progress: 22, status: 'active' }],
  'ali-parsa': [{ course: 'Advanced Figma Prototyping', progress: 100, status: 'completed' }, { course: 'UX Research Basics', progress: 35, status: 'active' }, { course: 'Color Theory Fundamentals', progress: 9, status: 'inactive' }, { course: 'Motion Basics', progress: 52, status: 'active' }],
  'reza-karimi': [{ course: 'Design Systems 101', progress: 100, status: 'completed' }, { course: 'UX Research Basics', progress: 73, status: 'active' }, { course: 'Typography for Screens', progress: 100, status: 'completed' }, { course: 'Color Theory Fundamentals', progress: 28, status: 'active' }, { course: 'Motion Basics', progress: 15, status: 'inactive' }],
  'mina-ahmadi': [{ course: 'UX Research Basics', progress: 18, status: 'inactive' }, { course: 'Motion Basics', progress: 66, status: 'active' }],
  'omid-rahimi': [{ course: 'Typography for Screens', progress: 60, status: 'active' }],
};

/** Every course a student is enrolled in, first course first. */
export function enrollmentsOf(s: Student): Enrollment[] {
  return [{ course: s.course, progress: s.progress, status: s.status }, ...(EXTRA[s.id] ?? [])];
}

export interface Message { id: string; from: 'me' | 'them'; text: string; time: string }
export interface Conversation {
  id: string;
  name: string;
  course: string;
  unread: number;
  messages: Message[];
  /** Group conversation (cohort chat). Listed under the Groups tab, not All. */
  group?: boolean;
}

export const CONVERSATIONS: Conversation[] = [
  {
    id: 'g1', name: 'Portfolio review · Cohort 3', course: '24 students', unread: 1, group: true,
    messages: [{ id: 'm1', from: 'them', text: 'Reminder: portfolio review starts Saturday at 10:00.', time: 'Sat' }],
  },
  {
    id: 'g2', name: 'UX Research Q&A', course: '18 students', unread: 0, group: true,
    messages: [{ id: 'm1', from: 'me', text: 'Questions for Tuesday go in this thread.', time: 'Dec 2' }],
  },
  {
    id: 'c1', name: 'Sheida Bakhshi', course: 'UX Research Basics', unread: 2,
    messages: [
      { id: 'm1', from: 'them', text: 'Hi Sanaz! I finished the interview module. Could you look at my research plan?', time: '9:12 am' },
      { id: 'm2', from: 'me', text: 'Of course. Share it in the assignment area and I will leave comments today.', time: '9:20 am' },
      { id: 'm3', from: 'them', text: 'Uploaded it. I was not sure how many participants to recruit.', time: '10:41 am' },
      { id: 'm4', from: 'them', text: 'Also, is the live Q&A still on Tuesday?', time: '10:42 am' },
    ],
  },
  {
    id: 'c2', name: 'Reza Karimi', course: 'Advanced Figma Prototyping', unread: 1,
    messages: [
      { id: 'm1', from: 'them', text: 'The smart animate example in session 7 does not open for me.', time: 'Yesterday' },
    ],
  },
  {
    id: 'c3', name: 'Kimiya Kalhor', course: 'Design Systems 101', unread: 0,
    messages: [
      { id: 'm1', from: 'them', text: 'Thank you for the course, I just got my certificate!', time: 'Mon' },
      { id: 'm2', from: 'me', text: 'Congratulations Kimiya, great work on the final project.', time: 'Mon' },
    ],
  },
  {
    id: 'c5', name: 'Laleh Moradi', course: 'UX Research Basics', unread: 0,
    messages: [
      { id: 'm1', from: 'them', text: 'Can I get an extension for the synthesis assignment?', time: 'Nov 25' },
      { id: 'm2', from: 'me', text: 'Yes, you have until next Friday.', time: 'Nov 25' },
    ],
  },
  {
    id: 'c4', name: 'Mina Ahmadi', course: 'Typography for Screens', unread: 0,
    messages: [
      { id: 'm1', from: 'me', text: 'Hi Mina, the type scale worksheet is now in session 4.', time: 'Nov 28' },
      { id: 'm2', from: 'them', text: 'Perfect, thanks!', time: 'Nov 28' },
    ],
  },
];

export type NotificationKind = 'enrollment' | 'message' | 'review' | 'payout' | 'system';
export interface AppNotification { id: string; kind: NotificationKind; title: string; detail: string; time: string; unread: boolean; to: string }

export const NOTIFICATIONS: AppNotification[] = [
  { id: 'n1', kind: 'enrollment', title: '3 new students enrolled', detail: 'Design Systems 101', time: '12 min ago', unread: true, to: '/students' },
  { id: 'n2', kind: 'message', title: 'New message from Sheida Bakhshi', detail: 'Also, is the live Q&A still on Tuesday?', time: '1 h ago', unread: true, to: '/messages' },
  { id: 'n3', kind: 'review', title: 'New 5-star review', detail: 'Advanced Figma Prototyping', time: '3 h ago', unread: true, to: '/analytics' },
  { id: 'n4', kind: 'payout', title: 'Payout of $1,240 sent', detail: 'To your bank account ending 4021', time: 'Yesterday', unread: false, to: '/earnings' },
  { id: 'n5', kind: 'system', title: 'Live Q&A is coming up', detail: 'Design Systems 101 · Tue, Dec 22 · 6:00 pm', time: 'Dec 17', unread: false, to: '/' },
];

export interface CourseRevenue { course: string; students: number; completion: number; rating: number; revenue: number }
export const COURSE_STATS: CourseRevenue[] = [
  { course: 'Design Systems 101', students: 518, completion: 78, rating: 4.9, revenue: 3480 },
  { course: 'Advanced Figma Prototyping', students: 342, completion: 64, rating: 4.8, revenue: 2620 },
  { course: 'UX Research Basics', students: 211, completion: 71, rating: 4.7, revenue: 1310 },
  { course: 'Color Theory Fundamentals', students: 177, completion: 83, rating: 4.6, revenue: 1010 },
];

/** Figma Analytics › Course performance rows (5 different courses). */
export const ANALYTICS_ROWS: CourseRevenue[] = [
  COURSE_STATS[0], COURSE_STATS[1],
  { course: 'UX Research Basics', students: 286, completion: 64, rating: 4.7, revenue: 1860 },
  COURSE_STATS[2],
  { course: 'Color Theory Fundamentals', students: 177, completion: 83, rating: 4.3, revenue: 1010 },
];

export type PayoutStatus = 'paid' | 'pending' | 'processing';
export interface Payout { id: string; date: string; amount: number; method: string; status: PayoutStatus }
export const PAYOUTS: Payout[] = [
  { id: 'PO-1042', date: 'Dec 15, 2026', amount: 1860, method: 'Bank · 4021', status: 'pending' },
  { id: 'PO-1041', date: 'Dec 2, 2026', amount: 1240, method: 'Bank · 4021', status: 'paid' },
  { id: 'PO-1040', date: 'Nov 15, 2026', amount: 2105, method: 'Bank · 4021', status: 'paid' },
  { id: 'PO-1039', date: 'Nov 1, 2026', amount: 1730, method: 'PayPal', status: 'paid' },
  { id: 'PO-1038', date: 'Oct 15, 2026', amount: 1485, method: 'PayPal', status: 'paid' },
];

export const MONTHLY_EARNINGS = [
  { label: 'Jul', value: 1420 }, { label: 'Aug', value: 1980 }, { label: 'Sep', value: 2350 },
  { label: 'Oct', value: 2890 }, { label: 'Nov', value: 3835 }, { label: 'Dec', value: 1860 },
];
