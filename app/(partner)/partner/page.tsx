import Link from 'next/link';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  IndianRupee,
  Info,
  Plus,
  ShieldAlert,
  Store,
  TrendingUp,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/menuquo/page-header';
import { StatusPill } from '@/components/menuquo/status-pill';
import { requirePartner } from '@/lib/auth/access';
import { computePartnerShare } from '@/lib/auth/roles';
import { getPartnerClients } from '@/lib/data/partner';
import { formatDate, formatINR } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Partner overview' };

export default async function PartnerOverviewPage() {
  const { user, partner } = await requirePartner();
  const clients = await getPartnerClients(partner.id);

  const unclaimed = clients.filter((c) => !c.restaurant.ownerId);
  const live = clients.filter(
    (c) => c.subscription?.status === 'active' || c.subscription?.status === 'trialing'
  );
  const activePaid = clients.filter((c) => c.subscription?.status === 'active');

  const projectedMonthlyShare = clients.reduce((total, c) => {
    if (c.subscription?.status === 'canceled') return total;
    return (
      total +
      computePartnerShare({
        customerFacingPrice: Number(c.relationship.customerFacingPrice ?? 0),
        commissionType:
          c.relationship.commissionType === 'percentage' ? 'percentage' : 'fixed_fee',
        commissionValue: Number(c.relationship.commissionValue),
      })
    );
  }, 0);

  const stats = [
    {
      label: 'Client restaurants',
      value: clients.length,
      hint: `${live.length} on trial or active`,
      icon: Store,
    },
    {
      label: 'Awaiting claim',
      value: unclaimed.length,
      hint: 'Owner hasn’t claimed yet',
      icon: Clock,
    },
    {
      label: 'Paid & active',
      value: activePaid.length,
      hint: 'Subscriptions marked active',
      icon: CheckCircle2,
    },
    {
      label: 'Projected monthly share',
      value: formatINR(projectedMonthlyShare),
      hint: 'If every client stays on plan',
      icon: TrendingUp,
    },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="Partner workspace"
        title={`Welcome, ${(user.name || 'Partner').split(' ')[0]}`}
        description={`Manage your restaurant clients, their commercial terms and the monthly share you keep — from ${partner.companyName || 'your partner account'}.`}
        actions={
          <Button asChild className="rounded-full">
            <Link href="/partner/clients/new">
              <Plus className="size-4" />
              Add a client
            </Link>
          </Button>
        }
      />

      {/* Honest payouts ribbon */}
      <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-950 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 size-4.5 shrink-0 text-amber-700" />
          <p className="text-sm leading-relaxed text-amber-900/85">
            <span className="font-semibold text-amber-950">
              Online payments and payouts are not connected yet.
            </span>{' '}
            Nothing has been collected from your clients and no payout has been sent. Figures here
            are projections from your agreed terms.
          </p>
        </div>
        <Button asChild variant="outline" size="sm" className="shrink-0 rounded-full bg-white">
          <Link href="/partner/earnings">
            View earnings
            <ArrowRight className="size-3.5" />
          </Link>
        </Button>
      </div>

      {/* KYC reminder */}
      {partner.kycStatus !== 'verified' && (
        <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-warm-border bg-white p-4 shadow-[0_1px_2px_rgb(43_26_18_/_0.03)] sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Building2 className="size-4.5" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-semibold text-stone-900">
                  Partner verification is {partner.kycStatus}
                </p>
                <StatusPill status={partner.kycStatus} />
              </div>
              <p className="mt-0.5 text-xs leading-relaxed text-stone-500">
                {partner.kycStatus === 'submitted'
                  ? 'Your payout details are submitted and waiting for a MENQUO admin to review.'
                  : 'Add your PAN and bank details in Business & KYC so payouts can be enabled once payments go live.'}
              </p>
            </div>
          </div>
          <Button asChild variant="outline" size="sm" className="shrink-0 rounded-full bg-white">
            <Link href="/partner/profile">
              Business &amp; KYC
              <ArrowRight className="size-3.5" />
            </Link>
          </Button>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-warm-border bg-white p-4 shadow-[0_1px_2px_rgb(43_26_18_/_0.03)] sm:p-5"
          >
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <stat.icon className="size-4.5" />
            </span>
            <p className="mt-4 font-display text-3xl font-extrabold tracking-tight text-stone-900">
              {stat.value}
            </p>
            <p className="mt-0.5 text-sm font-semibold text-stone-700">{stat.label}</p>
            <p className="mt-0.5 text-xs text-stone-500">{stat.hint}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        {/* Recent clients */}
        <section className="overflow-hidden rounded-2xl border border-warm-border bg-white shadow-[0_1px_2px_rgb(43_26_18_/_0.03)]">
          <div className="flex items-center justify-between gap-3 border-b border-warm-border px-5 py-4 sm:px-6">
            <div>
              <h2 className="font-display text-base font-bold text-stone-900">Your clients</h2>
              <p className="mt-0.5 text-xs text-stone-500">
                Restaurants you onboarded and your commercial relationship with each.
              </p>
            </div>
            <Button asChild variant="ghost" size="sm" className="rounded-full">
              <Link href="/partner/clients">
                View all
                <ArrowRight className="size-3.5" />
              </Link>
            </Button>
          </div>

          {clients.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Store className="size-5" />
              </span>
              <h3 className="mt-4 font-display text-base font-bold text-stone-900">
                No client restaurants yet
              </h3>
              <p className="mx-auto mt-1 max-w-sm text-sm leading-relaxed text-stone-500">
                Onboard your first restaurant, set their plan and your monthly share, then share a
                claim link with the owner.
              </p>
              <Button asChild className="mt-5 rounded-full">
                <Link href="/partner/clients/new">
                  <Plus className="size-4" />
                  Add your first client
                </Link>
              </Button>
            </div>
          ) : (
            <ul className="divide-y divide-warm-border/70">
              {clients.slice(0, 5).map(({ relationship, restaurant, subscription, plan }) => {
                const share = computePartnerShare({
                  customerFacingPrice: Number(relationship.customerFacingPrice ?? 0),
                  commissionType:
                    relationship.commissionType === 'percentage' ? 'percentage' : 'fixed_fee',
                  commissionValue: Number(relationship.commissionValue),
                });
                return (
                  <li key={relationship.id}>
                    <Link
                      href={`/partner/clients/${relationship.id}`}
                      className="flex items-center gap-3.5 px-5 py-4 transition-colors hover:bg-[hsl(30_40%_98.5%)] sm:px-6"
                    >
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 font-display text-sm font-extrabold text-primary">
                        {restaurant.name.slice(0, 1).toUpperCase()}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="truncate text-sm font-semibold text-stone-900">
                            {restaurant.name}
                          </p>
                          <StatusPill status={relationship.status} />
                          {!restaurant.ownerId && <StatusPill status="pending" label="Unclaimed" />}
                        </div>
                        <p className="mt-0.5 truncate text-xs text-stone-500">
                          {plan?.name ?? 'Plan'} · Restaurant pays{' '}
                          {formatINR(relationship.customerFacingPrice)} · You keep{' '}
                          {formatINR(share)}
                        </p>
                      </div>
                      <div className="hidden shrink-0 text-right sm:block">
                        {subscription ? (
                          <>
                            <StatusPill status={subscription.status} />
                            <p className="mt-1 text-[11px] text-stone-400">
                              {subscription.status === 'trialing'
                                ? `Trial ends ${formatDate(subscription.trialEnd)}`
                                : `Renews ${formatDate(subscription.currentPeriodEnd)}`}
                            </p>
                          </>
                        ) : (
                          <span className="text-xs text-stone-400">No subscription</span>
                        )}
                      </div>
                      <ArrowRight className="size-4 shrink-0 text-stone-300" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Right rail */}
        <div className="space-y-6">
          <section className="rounded-2xl border border-warm-border bg-white p-5 shadow-[0_1px_2px_rgb(43_26_18_/_0.03)] sm:p-6">
            <div className="flex items-center gap-2.5">
              <IndianRupee className="size-4.5 text-primary" />
              <h2 className="font-display text-base font-bold text-stone-900">
                How your share works
              </h2>
            </div>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-start justify-between gap-4">
                <dt className="text-stone-500">You set the customer price</dt>
                <dd className="text-right font-medium text-stone-800">
                  {formatINR(
                    clients[0] ? Number(clients[0].relationship.customerFacingPrice ?? 0) : 599)
                  }{' '}
                  <span className="text-xs font-normal text-stone-400">example</span>
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="text-stone-500">You keep your share</dt>
                <dd className="text-right font-medium text-sage">
                  {formatINR(projectedMonthlyShare)} <span className="text-xs font-normal text-stone-400">/ mo projected</span>
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4 border-t border-warm-border/70 pt-3">
                <dt className="text-stone-500">Collected so far</dt>
                <dd className="text-right font-semibold text-stone-900">{formatINR(0)}</dd>
              </div>
            </dl>
            <div className="mt-4 flex items-start gap-2 rounded-xl bg-amber-50 px-3.5 py-3 text-xs leading-relaxed text-amber-900 ring-1 ring-amber-100">
              <Info className="mt-0.5 size-3.5 shrink-0 text-amber-600" />
              <p>
                Attribution and your share stay tied to this restaurant even after the owner claims
                it. They can revoke your delegated dashboard access without changing billing.
              </p>
            </div>
          </section>

          <section className="rounded-2xl border border-warm-border bg-[hsl(30_40%_98%)] p-5">
            <h3 className="text-sm font-semibold text-stone-900">Quick actions</h3>
            <div className="mt-3 space-y-2">
              <Link
                href="/partner/clients/new"
                className="flex items-center justify-between rounded-xl border border-warm-border bg-white px-3.5 py-2.5 text-sm font-medium text-stone-700 transition-colors hover:border-primary/30 hover:text-primary"
              >
                Add a client restaurant
                <ArrowRight className="size-3.5" />
              </Link>
              <Link
                href="/partner/earnings"
                className="flex items-center justify-between rounded-xl border border-warm-border bg-white px-3.5 py-2.5 text-sm font-medium text-stone-700 transition-colors hover:border-primary/30 hover:text-primary"
              >
                Review projected earnings
                <ArrowRight className="size-3.5" />
              </Link>
              <Link
                href="/partner/profile"
                className="flex items-center justify-between rounded-xl border border-warm-border bg-white px-3.5 py-2.5 text-sm font-medium text-stone-700 transition-colors hover:border-primary/30 hover:text-primary"
              >
                Update business &amp; KYC
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
