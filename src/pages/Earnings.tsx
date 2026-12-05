import { useState } from 'react';
import { Download, Wallet } from 'lucide-react';
import { Banknote, Calendar, BarChart3 } from '../components/icons';
import { AppShell } from '../components/composite';
import { Badge, Button, Card, Dialog, IconButton, Input, ProgressBar } from '../components/core';
import { useToast } from '../app/toast';
import { COURSE_STATS, MONTHLY_EARNINGS, PAYOUTS, type Payout, type PayoutStatus } from '../data/mock';
import { Stat } from './Dashboard';
import './pages.css';
import './pages-extra.css';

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
  const [payouts, setPayouts] = useState<Payout[]>(PAYOUTS);
  const [available, setAvailable] = useState(640);
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState('640');
  const [method, setMethod] = useState('Bank · 4021');
  const max = Math.max(...MONTHLY_EARNINGS.map((m) => m.value));
  const totalRevenue = COURSE_STATS.reduce((s, c) => s + c.revenue, 0);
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
      subtitle="Revenue from your courses and your payouts."
      actions={<Button leadingIcon={<Wallet />} onClick={() => { setAmount(String(available)); setOpen(true); }} disabled={available <= 0}>Withdraw</Button>}
    >
      <section className="stats-grid" aria-label="Earnings overview">
        <Stat title="Total earnings" icon={<Banknote />} value="$8,420" trend="+12%" caption="vs. last 30 days" />
        <Stat title="This month" icon={<BarChart3 />} value="$1,860" trend="+$320" caption="vs. last month" />
        <Stat title="Available to withdraw" icon={<Wallet />} value={money(available)} caption="after the refund window" />
        <Stat title="Next payout" icon={<Calendar />} value="Dec 15" caption="automatic, every 2 weeks" />
      </section>

      <div className="split split--even">
        <Card title="Earnings per month" description="Last 6 months">
          <ol className="bars" aria-label="Earnings per month">
            {MONTHLY_EARNINGS.map((m, i) => (
              <li key={m.label} className={i === MONTHLY_EARNINGS.length - 1 ? 'is-current' : undefined}>
                <span className="bars__value"><span className="visually-hidden">{m.label}: {money(m.value)}</span><span className="bars__full" aria-hidden>{money(m.value)}</span><span className="bars__short" aria-hidden>${(m.value / 1000).toFixed(1)}k</span></span>
                <span className="bars__bar" style={{ height: `${(m.value / max) * 75}%` }} aria-hidden />
                <span className="bars__label" aria-hidden>{m.label}</span>
              </li>
            ))}
          </ol>
        </Card>
        <Card title="Revenue by course" description={`${money(totalRevenue)} in total`}>
          <ul className="share">
            {COURSE_STATS.map((c) => (
              <li key={c.course}>
                <span className="share__top"><span className="share__name">{c.course}</span><span className="share__value">{money(c.revenue)}</span></span>
                <ProgressBar value={Math.round((c.revenue / totalRevenue) * 100)} label={`${c.course} share of revenue`} />
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card title="Payouts" description="Paid to your account every 2 weeks.">
        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Payout</th>
                <th scope="col" className="data-table__optional">Date</th>
                <th scope="col" className="data-table__optional">Method</th>
                <th scope="col">Status</th>
                <th scope="col" className="data-table__num">Amount</th>
                <th scope="col"><span className="visually-hidden">Invoice</span></th>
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
                  <td className="data-table__num">
                    <IconButton appearance="ghost" label={`Download invoice ${p.id}`} icon={<Download />} onClick={() => toast.show({ tone: 'success', message: `Invoice ${p.id} downloaded (PDF).` })} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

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
