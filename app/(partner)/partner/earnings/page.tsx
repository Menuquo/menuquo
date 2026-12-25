import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  IndianRupee,
  ReceiptText,
  ShieldAlert,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageHeader, EmptyState } from '@/components/menuquo/page-header';
import { StatusPill } from '@/components/menuquo/status-pill';
import { requirePartner } from '@/lib/auth/access';
import { computePartnerShare } from '@/lib/auth/roles';
import { BILLING_EVENT_LABELS } from '@/lib/constants';
import { getPartnerBillingEvents, getPartnerClients } from '@/lib/data/partner';
import { formatDate, formatINR, titleCase } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Earnings' };

export default async function PartnerEarningsPage() {
  const { partner } = await requirePartner();
  const [clients, eventRows] = await Promise.all([
    getPartnerClients(partner.id),
    getPartnerBillingEvents(partner.id, 60),
  ]);

  const breakdown = clients.map((row) => {
    const price = Number(row.relationship.customerFacingPrice ?? 0);
    const share = computePartnerShare({
      customerFacingPrice: price,
      commissionType:
        row.relationship.commissionType === 'percentage' ? 'percentage' : 'fixed_fee',
      commissionValue: Number(row.relationship.commissionValue),
    });
    return {
      id: row.relationship.id,
      restaurantName: row.restaurant.name,
      planName: row.plan?.name ?? '—',
      status: row.subscription?.status ?? 'none',
      price,
      share,
      periodEnd:
        row.subscription?.status === 'trialing'
          ? row.subscription.trialEnd
          : row.subscription?.currentPeriodEnd ?? null,
    };
  });

  const activeBreakdown = breakdown.filter((b) => b.status === 'active');
  const trialBreakdown = breakdown.filter((b) => b.status === 'trialing');

  const activeMonthly = activeBreakdown.reduce((sum, b) => sum + b.share, 0);
  const trialMonthly = trialBreakdown.reduce((sum, b) => sum + b.share, 0);
  const projectedMonthly = activeMonthly + trialMonthly;

  // No payment provider is connected, so nothing has actually been collected.
  // Billing events exist for history only; completed payment events aren't real money yet.
  const paymentsConnected = false;
  const collected = paymentsConnected
    ? eventRows
        .filter((row) => row.event.status === 'completed' && row.event.provider)
        .reduce((sum, row) => sum + Number(row.event.partnerShare ?? 0), 0)
    : 0;
  const paidOut = 0;

  return (
    <div>
      <PageHeader
        eyebrow="Earnings"
        title="What you keep"
        description="Your share from every client restaurant, what is projected each month, and every billing event recorded so far."
        actions={
          <Button asChild className="rounded-full">
            <Link href="/partner/clients/new">
              Add a client
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        }
      />

      {/* Honest provider notice */}
      <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-amber-950 sm:flex-row sm:items-start">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
          <ShieldAlert className="size-5" />
        </span>
        <div className="flex-1">
          <h2 className="font-display text-base font-bold">
            Online payments &amp; payouts are not connected yet
          </h2>
          <p className="mt-1 max-w-3xl text-sm leading-relaxed text-amber-900/80">
            No client has been charged and no partner payout has been sent through MENQUO.
            Projected figures below come from the terms you agreed with each restaurant and are
            what you would earn once a payment provider is live. Payouts are not split
            automatically.
          </p>
        </div>
        <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full bg-white/70 px-3 py-1 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-200">
          Payout provider: not connected
        </span>
      </div>

      {/* Stats */}
      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-warm-border bg-white p-5 shadow-[0_1px_2px_rgb(43_26_18_/_0.03)]">
          <span className="flex size-9 items-center justify-center rounded-xl bg-sage-soft text-sage">
            <CheckCircle2 className="size-4.5" />
          </span>
          <p className="mt-4 font-display text-3xl font-extrabold tracking-tight text-stone-900">
            {formatINR(activeMonthly)}
            <span className="font-sans text-xs font-medium text-stone-400"> / mo</span>
          </p>
          <p className="mt-0.5 text-sm font-semibold text-stone-700">Active monthly share</p>
          <p className="mt-0.5 text-xs text-stone-500">
            {activeBreakdown.length} paid-active client{activeBreakdown.length === 1 ? '' : 's'} on
            record
          </p>
        </div>

        <div className="rounded-2xl border border-warm-border bg-white p-5 shadow-[0_1px_2px_rgb(43_26_18_/_0.03)]">
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Clock className="size-4.5" />
          </span>
          <p className="mt-4 font-display text-3xl font-extrabold tracking-tight text-stone-900">
            {formatINR(trialMonthly)}
            <span className="font-sans text-xs font-medium text-stone-400"> / mo</span>
          </p>
          <p className="mt-0.5 text-sm font-semibold text-stone-700">Potential from trials</p>
          <p className="mt-0.5 text-xs text-stone-500">
            {trialBreakdown.length} client{trialBreakdown.length === 1 ? '' : 's'} on a free trial
          </p>
        </div>

        <div className="rounded-2xl border border-warm-border bg-white p-5 shadow-[0_1px_2px_rgb(43_26_18_/_0.03)]">
          <span className="flex size-9 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
            <IndianRupee className="size-4.5" />
          </span>
          <p className="mt-4 font-display text-3xl font-extrabold tracking-tight text-stone-900">
            {formatINR(collected)}
          </p>
          <p className="mt-0.5 text-sm font-semibold text-stone-700">Collected via MENQUO</p>
          <p className="mt-0.5 text-xs text-stone-500">No payment provider connected</p>
        </div>

        <div className="rounded-2xl border border-warm-border bg-white p-5 shadow-[0_1px_2px_rgb(43_26_18_/_0.03)]">
          <span className="flex size-9 items-center justify-center rounded-xl bg-stone-100 text-stone-600">
            <Wallet className="size-4.5" />
          </span>
          <p className="mt-4 font-display text-3xl font-extrabold tracking-tight text-stone-900">
            {formatINR(paidOut)}
          </p>
          <p className="mt-0.5 text-sm font-semibold text-stone-700">Payouts sent</p>
          <p className="mt-0.5 text-xs text-stone-500">Payouts are not live yet</p>
        </div>
      </div>

      {/* Projected monthly share */}
      <section className="mt-6 overflow-hidden rounded-2xl border border-warm-border bg-white shadow-[0_1px_2px_rgb(43_26_18_/_0.03)]">
        <div className="flex flex-col gap-2 border-b border-warm-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-2.5">
            <TrendingUp className="size-4.5 text-primary" />
            <div>
              <h2 className="font-display text-base font-bold text-stone-900">
                Projected monthly share
              </h2>
              <p className="mt-0.5 text-xs text-stone-500">
                Based on your agreed terms, if every client stays on their current plan
              </p>
            </div>
          </div>
          <div className="text-left sm:text-right">
            <p className="font-display text-2xl font-extrabold tracking-tight text-stone-900">
              {formatINR(projectedMonthly)}
              <span className="font-sans text-xs font-medium text-stone-400"> / month</span>
            </p>
            <p className="text-[11px] text-stone-400">Projection only · nothing collected yet</p>
          </div>
        </div>

        {breakdown.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-semibold text-stone-800">No clients to project yet</p>
            <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-stone-500">
              Add a client restaurant and agree commercial terms to see your projected monthly
              share.
            </p>
            <Button asChild size="sm" className="mt-4 rounded-full">
              <Link href="/partner/clients/new">Add your first client</Link>
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-warm-border text-[11px] uppercase tracking-[0.12em] text-stone-400">
                  <th className="px-5 py-3 font-semibold sm:px-6">Restaurant</th>
                  <th className="px-3 py-3 font-semibold">Plan</th>
                  <th className="px-3 py-3 font-semibold">Subscription</th>
                  <th className="px-3 py-3 text-right font-semibold">Client pays</th>
                  <th className="px-5 py-3 text-right font-semibold sm:px-6">You keep / mo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-warm-border/70">
                {breakdown.map((row) => (
                  <tr key={row.id} className={row.status === 'canceled' ? 'opacity-55' : ''}>
                    <td className="px-5 py-3.5 sm:px-6">
                      <Link
                        href={`/partner/clients/${row.id}`}
                        className="font-medium text-stone-900 hover:text-primary"
                      >
                        {row.restaurantName}
                      </Link>
                    </td>
                    <td className="px-3 py-3.5 text-stone-600">{row.planName}</td>
                    <td className="px-3 py-3.5">
                      <StatusPill status={row.status} />
                    </td>
                    <td className="px-3 py-3.5 text-right font-medium text-stone-800">
                      {formatINR(row.price)}
                    </td>
                    <td className="px-5 py-3.5 text-right font-semibold text-sage sm:px-6">
                      {formatINR(row.share)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Billing events */}
      <section className="mt-6 overflow-hidden rounded-2xl border border-warm-border bg-white shadow-[0_1px_2px_rgb(43_26_18_/_0.03)]">
        <div className="flex flex-col gap-2 border-b border-warm-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-2.5">
            <ReceiptText className="size-4.5 text-primary" />
            <h2 className="font-display text-base font-bold text-stone-900">
              Billing event history
            </h2>
          </div>
          <p className="text-xs text-stone-500">
            Trial and subscription records for your clients. No payments have been processed.
          </p>
        </div>

        {eventRows.length === 0 ? (
          <EmptyState
            className="border-0 shadow-none"
            icon={<ReceiptText className="size-5" />}
            title="No billing events yet"
            description="Events recorded for your client restaurants will appear here."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-warm-border text-[11px] uppercase tracking-[0.12em] text-stone-400">
                  <th className="px-5 py-3 font-semibold sm:px-6">Date</th>
                  <th className="px-3 py-3 font-semibold">Restaurant</th>
                  <th className="px-3 py-3 font-semibold">Event</th>
                  <th className="px-3 py-3 text-right font-semibold">Amount</th>
                  <th className="px-3 py-3 text-right font-semibold">Your share</th>
                  <th className="px-5 py-3 text-right font-semibold sm:px-6">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-warm-border/70">
                {eventRows.map(({ event, restaurantName }) => (
                  <tr key={event.id} className="align-top">
                    <td className="whitespace-nowrap px-5 py-3.5 text-xs text-stone-500 sm:px-6">
                      {formatDate(event.createdAt)}
                    </td>
                    <td className="px-3 py-3.5 font-medium text-stone-900">{restaurantName}</td>
                    <td className="px-3 py-3.5">
                      <p className="font-medium text-stone-800">
                        {BILLING_EVENT_LABELS[event.type] || titleCase(event.type)}
                      </p>
                      {event.description && (
                        <p className="mt-0.5 max-w-[260px] text-xs leading-relaxed text-stone-500">
                          {event.description}
                        </p>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3.5 text-right font-medium text-stone-800">
                      {formatINR(event.amount)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3.5 text-right font-medium text-stone-800">
                      {formatINR(event.partnerShare ?? 0)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-right sm:px-6">
                      <StatusPill status={event.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <p className="mt-4 text-xs leading-relaxed text-stone-500">
        Payouts, tax invoices and automatic payment splitting are not enabled yet. When a payment
        provider is connected, this page will show real collected amounts and payout statuses.
      </p>
    </div>
  );
}
