import { useStartCourse } from './Dashboard';
import { AppShell } from '../components/composite';
import { Plus } from '../components/icons';
import { Badge, Button, Card } from '../components/core';
import { PAYOUTS, type PayoutStatus } from '../data/mock';
import { DemoRegion } from '../features/demo/DemoRegion';
import { Chart, SkCard, SkHead, SkStats, SkTable } from '../features/skeletons/PageSkeleton';
import { DailyEarnings, RevenueBreakdown } from '../features/earnings/EarningsCharts';
import './pages.css';
import './pages-extra.css';

/**
 * Earnings (not in Figma yet): Stat cards, Earnings per month (columns), Revenue by course
 * (Progress bars) and a Payouts table (no Withdraw action, as in Figma).
 */
const PAYOUT_BADGE: Record<PayoutStatus, { status: 'published' | 'draft' | 'info'; label: string }> = {
  paid: { status: 'published', label: 'Paid' },
  pending: { status: 'draft', label: 'Pending' },
  processing: { status: 'info', label: 'Processing' },
};
const money = (n: number) => `$${n.toLocaleString('en-US')}`;

export default function Earnings() {
  const start = useStartCourse();
  return (
    <AppShell title="Earnings">
      <div className="earnings-actions">
        <Button leadingIcon={<Plus />} onClick={start}>New course</Button>
      </div>

      <DemoRegion id="earnings.charts" skeleton={<><SkStats n={3} /><Chart /></>} group="Earnings" label="Earnings charts" states={['loading', 'error']} errorTitle="We couldn’t load your earnings">
        <div className="split split--even earnings-top">
          <DailyEarnings />
          <RevenueBreakdown />
        </div>
      </DemoRegion>

      <DemoRegion id="earnings.payouts" skeleton={<SkCard><SkHead /><SkTable rows={5} cols={5} lead={false} /></SkCard>} group="Earnings" label="Payouts" emptyIllustration="first" emptyTitle="No payouts yet" emptyDescription="Your first payout appears here after your first sale." errorTitle="We couldn’t load your payouts">
      <Card title="Payouts" description="Paid to your account every 2 weeks.">
        <div className="data-table-wrap earnings-payouts">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Payout</th>
                <th scope="col" className="data-table__optional">Date</th>
                <th scope="col" className="data-table__optional">Method</th>
                <th scope="col">Status</th>
                <th scope="col" className="data-table__num">Amount</th>
              </tr>
            </thead>
            <tbody>
              {PAYOUTS.slice(0, 4).map((p) => (
                <tr key={p.id}>
                  <td className="person__name">{p.id}</td>
                  <td className="data-table__muted data-table__optional">{p.date}</td>
                  <td className="data-table__optional">{p.method}</td>
                  <td><Badge status={PAYOUT_BADGE[p.status].status}>{PAYOUT_BADGE[p.status].label}</Badge></td>
                  <td className="data-table__num">{money(p.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      </DemoRegion>
    </AppShell>
  );
}
