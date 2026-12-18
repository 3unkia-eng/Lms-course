import { useParams } from 'react-router-dom';
import { AppShell } from '../components/composite';
import { useStore } from '../data/store';
import { Curriculum } from './Preview';
import './pages.css';
import { NotFound } from './NotFound';
import { DemoRegion } from '../features/demo/DemoRegion';

/** Course page (read-only). Target of "View course" and published cards. */
export default function CourseView() {
  const { id } = useParams();
  const { getCourse } = useStore();
  const course = getCourse(id);
  if (!course) return <NotFound title="We can’t find this course" description="It may have been deleted, or the link is wrong." backTo="/courses" backLabel="Back to courses" breadcrumb={[{ label: 'Home', to: '/' }, { label: 'Courses', to: '/courses' }, { label: 'Not found' }]} />;
  return (
    <AppShell
      title={course.title}
      subtitle="This is how students see your course."
      back="/courses"
      breadcrumb={[{ label: 'Home', to: '/' }, { label: 'Courses', to: '/courses' }, { label: course.title }]}
    >
      <DemoRegion id="course.content" skeletonKind="course" group="Course page" label="Course page" emptyTitle="No sessions yet" emptyDescription="Add sessions so students can start learning." emptyAction={{ label: 'Add sessions', to: `/courses/${course.id}/sessions`, brand: true }} errorTitle="We couldn’t load this course">
        <Curriculum course={course} />
      </DemoRegion>
    </AppShell>
  );
}
