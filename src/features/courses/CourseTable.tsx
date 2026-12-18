import { MoreHorizontal } from '../../components/icons';
import { Link } from 'react-router-dom';
import { CoverArt, coverImage } from '../../components/composite/CourseCard/CourseCover';
import { Badge, IconButton, Menu, ProgressBar, type MenuItem } from '../../components/core';
import { STATUS_LABEL } from '../../data/rules';
import type { Course } from '../../data/types';
import './CourseTable.css';

/**
 * Courses table (Figma Step 02 · Courses 1074:11338): Table header band (brand subtle) + rows with the course
 * cover and title, Level, Sessions, Completion, Updated and Status. The title is the link; the last column
 * keeps the course Menu (Edit, Duplicate, Archive, Delete) that the card used to carry.
 */
const SAMPLE_COMPLETION: Record<string, number> = {
  'Design Systems 101': 100, 'UX Research Basics': 64, 'Advanced Figma Prototyping': 41, 'Color Theory Fundamentals': 88,
};

function completion(c: Course) {
  if (c.status !== 'published' && c.status !== 'archived') return 0;
  return SAMPLE_COMPLETION[c.title] ?? (c.students ? 50 : 0);
}

function updated(at: number) {
  const mins = (Date.now() - at) / 60000;
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${Math.floor(mins)} min ago`;
  const d = new Date(at);
  const today = new Date();
  const days = Math.floor((new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime() - new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()) / 86400000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function CourseTable({ courses, to, actions }: { courses: Course[]; to: (c: Course) => string; actions: (c: Course) => MenuItem[] }) {
  return (
    <div className="course-table__wrap">
      <table className="course-table">
        <thead>
          <tr>
            <th scope="col" className="course-table__course">Course</th>
            <th scope="col" className="course-table__optional">Level</th>
            <th scope="col" className="course-table__optional">Sessions</th>
            <th scope="col" className="course-table__completion">Completion</th>
            <th scope="col" className="course-table__optional">Updated</th>
            <th scope="col">Status</th>
            <th scope="col"><span className="visually-hidden">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {courses.map((c) => {
            const img = coverImage(c);
            const title = c.title || 'Untitled course';
            const n = c.sessions.length || 0;
            return (
              <tr key={c.id} className="course-table__row">
                <td className="course-table__course">
                  <div className="course-table__cell">
                    <span className="course-table__thumb" aria-hidden>{img && <CoverArt src={img} />}</span>
                    <Link to={to(c)} className="course-table__link">{title}</Link>
                  </div>
                </td>
                <td className="course-table__optional">{c.level ? <Badge status="neutral">{c.level}</Badge> : '—'}</td>
                <td className="course-table__optional"><Badge status="neutral">{n} {n === 1 ? 'session' : 'sessions'}</Badge></td>
                <td className="course-table__completion"><ProgressBar value={completion(c)} label={`${title} completion`} /></td>
                <td className="course-table__optional">{updated(c.updatedAt)}</td>
                <td><Badge status={c.status}>{STATUS_LABEL[c.status]}</Badge></td>
                <td className="course-table__menu">
                  <Menu
                    label={`Actions for ${title}`}
                    items={actions(c)}
                    trigger={(p) => <IconButton {...p} appearance="ghost" label={`Actions for ${title}`} icon={<MoreHorizontal />} />}
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
