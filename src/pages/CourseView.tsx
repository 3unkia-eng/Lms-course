import { Pencil } from '../components/icons';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { AppShell } from '../components/composite';
import { Button } from '../components/core';
import { useStore } from '../data/store';
import { CourseHeader, Curriculum } from './Preview';
import './pages.css';
import { DemoRegion } from '../features/demo/DemoRegion';

/** Course page (read-only). Target of "View course" and published cards. */
export default function CourseView() {
  const { id } = useParams();
  const { getCourse } = useStore();
  const navigate = useNavigate();
  const course = getCourse(id);
  if (!course) return <Navigate to="/courses" replace />;
  return (
    <AppShell
      title={course.title}
      subtitle="This is how students see your course."
      back="/courses"
      breadcrumb={[{ label: 'Home', to: '/' }, { label: 'Courses', to: '/courses' }, { label: course.title }]}
      actions={<Button appearance="outlined" intent="neutral" leadingIcon={<Pencil />} onClick={() => navigate(`/courses/${course.id}/basic`)}>Edit course</Button>}
    >
      <DemoRegion id="course.content" group="Course page" label="Course page" designed={[]}>
        <CourseHeader course={course} />
        <Curriculum course={course} />
      </DemoRegion>
    </AppShell>
  );
}
