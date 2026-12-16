import { useState } from 'react';
import { Wallet } from 'lucide-react';
import { Plus } from '../components/icons';
import { AppShell } from '../components/composite';
import { Badge, Button, Card, Dialog, Input } from '../components/core';
import { useToast } from '../app/toast';
import { PAYOUTS, type Payout, type PayoutStatus } from '../data/mock';
import { DailyEarnings, RevenueBreakdown } from '../features/earnings/EarningsCharts';
import { useStartCourse } from './Dashboard';
import { Chart, SkCard, SkHead, SkStats, SkTable } from '../features/skeletons/PageSkeleton';
import './pages.css';
import './pages-extra.css';
import { DemoRegion } from '../features/demo/DemoRegion';
import { useDemoControl, failOption } from '../data/demo';

/**
 * Earnings (not in Figma yet): Stat cards, Earnings per month (columns), Revenue by course
 * (Progress bars), Payouts table with invoice download, and a Withdraw dialog with validation.
 */
const PAYOUT_BADGE: Record<PayoutStatus, { status: 'published' | 'draft' | 'info'; label: string }> = {
  paid: { status: 'published', label: 'Paid' },
  pending: { status: 'draft', label: 'Pending' },
  processing: { status: 'info', label: 'Processing' },
};
const money = (n: number) => `$${n.toLocaleString('en-US')}`;

export default function Earnings() {
  const toast = useToast();
  const start = useStartCourse();
  const [payouts, setPayouts] = useState<Payout[]>(PAYOUTS);
  const [available, setAvailable] = useState(640);
  const [open, setOpen] = useState(false);
  const withdrawResult = useDemoControl({ id: 'earnings.withdraw', group: 'Withdraw earnings', label: 'Withdraw', dialog: true, target: 'dialog[open]', options: failOption('Fails') }, open);
  const [amount, setAmount] = useState('640');
  const [method, setMethod] = useState('Bank · 4021');
    const value = Number(amount);
  const amountError = !amount
    ? 'Enter an amount'
    : Number.isNaN(value) || value <= 0
      ? 'Enter a number above 0'
      : value > available
        ? `You can withdraw up to ${money(available)}`
        : undefined;

  return (
    <AppShell
      title="Earnings"
      actions={<Button leadingIcon={<Plus />} onClick={start}>New course</Button>}
    >
      <DemoRegion id="earnings.charts" skeleton={<><SkStats n={3} /><Chart /></>} group="Earnings" label="Earnings charts" states={['loading', 'error']} errorTitle="We couldn’t load your earnings">
      <div className="split split--even earnings-top">
        <DailyEarnings />
        <RevenueBreakdown />
      </div>
      </DemoRegion>

      <DemoRegion id="earnings.payouts" skeleton={<SkCard><SkHead /><SkTable rows={5} cols={5} lead={false} /></SkCard>} group="Earnings" label="Payouts" emptyIllustration="first" emptyTitle="No payouts yet" emptyDescription="Your first payout appears here after your first sale." errorTitle="We couldn’t load your payouts">
      <Card title="Payouts" description="Paid to your account every 2 weeks." headerAside={<Button size="sm" appearance="outlined" intent="neutral" leadingIcon={<Wallet />} onClick={() => { setAmount(String(available)); setOpen(true); }} disabled={available <= 0}>Withdraw</Button>}>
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
              {payouts.map((p) => (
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

      <Dialog
        open={open}
        title="Withdraw earnings"
        onClose={() => setOpen(false)}
        actions={
          <>
            <Button
              fullWidth
              disabled={!!amountError}
              onClick={() => {
                if (withdrawResult === 'fails') { toast.show({ tone: 'error', message: 'Withdrawal didn’t go through. Your balance is unchanged.' }); return; }
                setPayouts((l) => [{ id: `PO-${1043 + l.length - PAYOUTS.length}`, date: 'Today', amount: value, method, status: 'processing' }, ...l]);
                setAvailable((a) => a - value);
                setOpen(false);
                toast.show({ tone: 'success', message: `${money(value)} is on its way. It usually arrives in 2–3 business days.` });
              }}
            >
              {amountError ? 'Withdraw' : `Withdraw ${money(value)}`}
            </Button>
            <Button fullWidth appearance="outlined" intent="neutral" onClick={() => setOpen(false)}>Cancel</Button>
          </>
        }
      >
        <div className="stack">
          <Input label="Amount (USD)" type="number" inputMode="decimal" value={amount} onChange={setAmount} error={amountError} helper={`Available: ${money(available)}`} />
          <Input label="Send to" value={method} onChange={setMethod} options={[{ value: 'Bank · 4021', label: 'Bank account · 4021' }, { value: 'PayPal', label: 'PayPal' }]} />
        </div>
      </Dialog>
    </AppShell>
  );
}
