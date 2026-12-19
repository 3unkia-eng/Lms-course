import { AlertCircle } from 'lucide-react';
import './CourseTable.css';
import { Button, EmptyState, Skeleton } from '../../components/core';

/** Courses table · Loading: same shape as CourseTable (Figma 1074:11338): header band, then rows with cover thumb + title, badges, progress and menu. */
export function CourseGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="course-table__wrap" aria-busy="true" aria-label="Loading courses">
      <table className="course-table course-table--list">
        <thead>
          <tr>
            <th scope="col" className="course-table__course">Course</th>
            <th scope="col">Level</th>
            <th scope="col">Sessions</th>
            <th scope="col" className="course-table__completion">Completion</th>
            <th scope="col">Updated</th>
            <th scope="col">Status</th>
            <th scope="col"><span className="visually-hidden">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: count }, (_, i) => (
            <tr key={i} className="course-table__row">
              <td className="course-table__course">
                <div className="course-table__cell">
                  <Skeleton shape="block" width="var(--spacing-8)" height="var(--spacing-8)" />
                  <Skeleton width="60%" />
                </div>
              </td>
              <td><Skeleton width="var(--space-16)" /></td>
              <td><Skeleton width="var(--space-16)" /></td>
              <td><Skeleton width="100%" /></td>
              <td><Skeleton width="var(--space-12)" /></td>
              <td><Skeleton width="var(--space-16)" /></td>
              <td><Skeleton shape="circle" width="var(--spacing-6)" height="var(--spacing-6)" /></td>
            </tr>
          ))}
        </tbody>
      </table>
      <span className="visually-hidden" role="status">Loading courses…</span>
    </div>
  );
}

/** State · Courses · Load error */
export function CourseGridError({ onRetry }: { onRetry: () => void }) {
  return (
    <EmptyState
      tone="error"
      icon={<AlertCircle />}
      title="We couldn't load your courses"
      description="Something went wrong on our side. Your courses are safe. Try again in a moment."
      action={<Button appearance="outlined" intent="neutral" onClick={onRetry}>Retry</Button>}
    />
  );
}
