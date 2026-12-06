import { Clock, MoreHorizontal, PlayCircle, Users } from '../../icons';
import { Link } from 'react-router-dom';
import type { Course } from '../../../data/types';
import { STATUS_LABEL, formatDuration, totalMinutes } from '../../../data/rules';
import { Badge, IconButton, Menu, type MenuItem } from '../../core';
import { CourseCover } from './CourseCover';
import './CourseCard.css';

/**
 * Course card (Composite · Figma 144:160): Cover slot (status badge + icon),
 * Category, Title, Meta (sessions, duration), Footer (students + action). The title link is stretched over
 * the card (whole card clickable); the Footer › Action Icon button opens a Menu (`actions`) and sits above it.
 */
export interface CourseCardProps {
  course: Course;
  to?: string;
  /** 'students' shows the Footer row; 'duration' (preview) hides it */
  meta?: 'students' | 'duration';
  /** On the Courses list: only Figma or uploaded images, no generated covers */
  list?: boolean;
  /** Footer › Action menu items. Without them the meatball is decorative. */
  actions?: MenuItem[];
}

export function CourseCard({ course, to, meta = 'students', list = false, actions }: CourseCardProps) {
  const sessions = course.sessions.length;
  const title = course.title || 'Untitled course';
  const body = (
    <>
      <div className="lms-course-card__cover">
        <CourseCover course={course} list={list} />
        <Badge status={course.status} dot className="lms-course-card__badge">{STATUS_LABEL[course.status]}</Badge>
      </div>
      <div className="lms-course-card__body">
        {course.category && <span className="lms-course-card__category">{course.category}</span>}
        <h3 className="lms-course-card__title clamp-2" title={title}>
          {to ? <Link to={to} className="lms-course-card__link">{title}</Link> : title}
        </h3>
        <div className="lms-course-card__meta">
          <span className="lms-course-card__meta-item">
            <PlayCircle aria-hidden /> {sessions} {sessions === 1 ? 'session' : 'sessions'}
          </span>
          <span className="lms-course-card__meta-item">
            <Clock aria-hidden /> {sessions ? formatDuration(totalMinutes(course)) : '—'}
          </span>
        </div>
      </div>
      {meta === 'students' && (
        <div className="lms-course-card__footer">
          <span className="lms-course-card__meta-item">
            <Users aria-hidden /> {course.students.toLocaleString('en-US')} students
          </span>
          {/* Figma Footer › Action: Icon button with the meatball icon, opens the course Menu. */}
          {actions ? (
            <Menu
              label={`Actions for ${title}`}
              className="lms-course-card__menu"
              items={actions}
              trigger={(p) => <IconButton {...p} className="lms-course-card__action-btn" label={`Actions for ${title}`} icon={<MoreHorizontal />} />}
            />
          ) : (
            <span className="lms-course-card__action" aria-hidden><MoreHorizontal /></span>
          )}
        </div>
      )}
    </>
  );
  return <article className={to ? 'lms-course-card lms-course-card--link' : 'lms-course-card'}>{body}</article>;
}
