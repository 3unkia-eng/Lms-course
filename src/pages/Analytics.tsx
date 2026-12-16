import { useState } from 'react';
import { Star, TrendingUp } from 'lucide-react';
import { Clock, Users } from '../components/icons';
import { AppShell } from '../components/composite';
import { Card, ProgressBar, Tabs } from '../components/core';
import { COURSE_STATS } from '../data/mock';
import { AudienceCard } from '../features/dashboard/AudienceCard';
import { EnrollmentLine } from '../features/dashboard/EnrollmentLine';
import { LearnerActivity } from '../features/dashboard/LearnerActivity';
import { Stat } from './Dashboard';
import './pages.css';
import './pages-extra.css';
import { DemoRegion } from '../features/demo/DemoRegion';

/**
 * Analytics (not in Figma yet; built from the dashboard parts): period Tabs, Stat cards, Enrollment activity
 * line chart, Course completion gauge, Learner activity heatmap and a Course performance table.
 */
type Period = '7' | '30' | '365';
const FIGURES: Record<Period, { enroll: string; d1: string; watch: string; d2: string; completion: string; d3: string; rating: string; d4: string; caption: string }> = {
  '7': { enroll: '268', d1: '+12%', watch: '412h', d2: '+5%', completion: '71%', d3: '+1pt', rating: '4.8', d4: '+0.1', caption: 'vs. previous 7 days' },
  '30': { enroll: '1,124', d1: '+18%', watch: '1,860h', d2: '+9%', completion: '72%', d3: '+3pt', rating: '4.8', d4: '+0.2', caption: 'vs. previous 30 days' },
  '365': { enroll: '9,870', d1: '+64%', watch: '21,400h', d2: '+41%', completion: '69%', d3: '+6pt', rating: '4.7', d4: '+0.3', caption: 'vs. previous year' },
};

export default function Analytics() {
  const [period, setPeriod] = useState<Period>('30');
  const f = FIGURES[period];
  return (
    <AppShell title="Analytics" subtitle="How learners find, watch and finish your courses.">
      <Tabs<Period>
        label="Period"
        value={period}
        onChange={setPeriod}
        items={[{ value: '7', label: 'Last 7 days' }, { value: '30', label: 'Last 30 days' }, { value: '365', label: 'Last 12 months' }]}
      />
      <DemoRegion id="analytics.content" skeletonKind="analytics" group="Analytics" label="Analytics" emptyIllustration="first" emptyTitle="No data to show yet" emptyDescription="Analytics fill in once students enroll in your courses and start watching." emptyAction={{ label: 'View courses', to: '/courses' }} errorTitle="We couldn’t load your analytics">
      <section className="stats-grid" aria-label="Analytics overview">
        <Stat title="New enrollments" icon={<Users />} value={f.enroll} trend={f.d1} caption={f.caption} />
        <Stat title="Watch time" icon={<Clock />} value={f.watch} trend={f.d2} caption={f.caption} />
        <Stat title="Completion rate" icon={<TrendingUp />} value={f.completion} trend={f.d3} caption={f.caption} />
        <Stat title="Avg. rating" icon={<Star />} value={f.rating} trend={f.d4} caption={f.caption} />
      </section>
      <div className="dashboard-overview">
        <div className="dashboard-overview__main">
          <EnrollmentLine />
          <Card title="Course performance" description="Sorted by revenue">
            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">Course</th>
                    <th scope="col" className="data-table__num">Students</th>
                    <th scope="col">Completion</th>
                    <th scope="col">Rating</th>
                    <th scope="col" className="data-table__num">Revenue</th>
                  </tr>
                </thead>
                <tbody>
                  {COURSE_STATS.map((c) => (
                    <tr key={c.course}>
                      <td className="person__name">{c.course}</td>
                      <td className="data-table__num">{c.students.toLocaleString('en-US')}</td>
                      <td><ProgressBar value={c.completion} label={`${c.course} completion`} /></td>
                      <td><span className="rating"><Star aria-hidden />{c.rating.toFixed(1)}</span></td>
                      <td className="data-table__num">${c.revenue.toLocaleString('en-US')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
        <div className="dashboard-overview__side">
          <LearnerActivity periods />
          <AudienceCard />
        </div>
      </div>
      </DemoRegion>
    </AppShell>
  );
}
