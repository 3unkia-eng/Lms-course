import { Link } from 'react-router-dom';
import { Card, ProgressBar } from '../../components/core';
import { Star } from 'lucide-react';
import '../courses/CourseTable.css';
import './TopCourses.css';

/** Top courses (Figma Dashboard v2 1010:12748): Course, Students, Completion, Rating. Sample figures. */
const ROWS = [
  { title: 'Design Systems 101', students: 412, completion: 92, rating: 4.9 },
  { title: 'UX Research Basics', students: 286, completion: 64, rating: 4.7 },
  { title: 'Interaction Design', students: 174, completion: 48, rating: 4.6 },
  { title: 'Design Thinking', students: 98, completion: 31, rating: 4.4 },
];

export function TopCourses() {
  return (
    <Card className="top-courses" title="Top courses" headerAside={<Link className="link-aside" to="/courses">View all</Link>} headingLevel={2}>
      <div className="course-table__wrap">
        <table className="course-table">
          <thead>
            <tr>
              <th scope="col" className="course-table__course">Course</th>
              <th scope="col">Students</th>
              <th scope="col" className="course-table__completion">Completion</th>
              <th scope="col">Monthly growth</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r) => (
              <tr key={r.title} className="course-table__row">
                <td className="course-table__course"><span className="course-table__link">{r.title}</span></td>
                <td>{r.students}</td>
                <td><ProgressBar value={r.completion} label={`${r.title} completion`} /></td>
                <td><span className="top-courses__rating"><Star aria-hidden />{r.rating.toFixed(1)}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
