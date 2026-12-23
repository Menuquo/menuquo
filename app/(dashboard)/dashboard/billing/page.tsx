import Link from 'next/link';
import { asc, desc, eq } from 'drizzle-orm';
import {
  ArrowRight,
  CalendarClock,
  Check,
  CreditCard,
  IndianRupee,
  Info,
  ReceiptText,
  ShieldAlert,
} from 'lucide-react';
import { db } from '@/lib/db/drizzle';
import { billingEvents, plans as plansTable } from '@/lib/db/schema';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/menuquo/page-header';
import { StatusPill } from '@/components/menuquo/status-pill';
import { requireWorkspace } from '@/lib/auth/access';
import { BILLING_EVENT_LABELS } from '@/lib/constants';
import { formatDate, formatINR, titleCase } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Plan & billing' };

function daysUntil(date: Date | null | undefined) {
  if (!date) return null;
  return Math.ceil((new Date(date).getTime() - Date.now()) / (24 * 60 * 60 * 1000));
}

export default async function BillingPage() {
  const workspace = await requireWorkspace('view');
  const { restaurant, subscription, plan, access } = workspace;

  const [activePlans, events] = await Promise.all([
    db
      .select()
      .from(plansTable)
      .where(eq(plansTable.isActive, true))
      .orderBy(asc(plansTable.sortOrder)),
    db
      .select()
      .from(billingEvents)
      .where(eq(billingEvents.restaurantId, restaurant.id))
      .orderBy(desc(billingEvents.createdAt), desc(billingEvents.id))
      .limit(30),
  ]);

  // MENQUO has no live payment provider wired up yet. Never imply otherwise.
  const paymentsConnected = false;
  const trialDays = subscription?.status === 'trialing' ? daysUntil(subscription.trialEnd) : null;
  const isOwner = access === 'owner';

  return (
    <div>
      <PageHeader
        eyebrow="Plan & billing"
        title="Subscription and billing history"
        description="See the plan this restaurant is on, what is included, and every billing event recorded so far."
      />

      {/* Honest provider notice */}
      <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-amber-950 sm:flex-row sm:items-start">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
          <ShieldAlert className="size-5" />
        </span>
        <div className="flex-1">
          <h2 className="font-display text-base font-bold">
            Online payments are not connected yet
          </h2>
          <p className="mt-1 max-w-3xl text-sm leading-relaxed text-amber-900/80">
            No card has been charged and no payment has been collected through MENQUO. Your
            restaurant can keep using its current plan while we finish integrating a live
            payment provider. When billing goes live, you&apos;ll see clear payment details
            here before anything is charged.
          </p>
        </div>
        <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full bg-white/70 px-3 py-1 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-200">
          <Info className="size-3" />
          Payment provider: not connected
        </span>
      </div>

      {/* Current subscription */}
      <section className="rounded-2xl border border-warm-border bg-white p-5 shadow-[0_1px_2px_rgb(43_26_18_/_0.03)] sm:p-6">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <CreditCard className="size-5.5" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-xl font-extrabold text-stone-900">
                  {plan ? `${plan.name} plan` : 'No plan selected'}
                </h2>
                {subscription && <StatusPill status={subscription.status} />}
              </div>
              <p className="mt-1 text-sm text-stone-500">
                {plan
                  ? `${formatINR(plan.price)} / ${plan.interval}${plan.description ? ` · ${plan.description}` : ''}`
                  : 'Choose a plan to publish your restaurant menu.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm sm:gap-6">
            <div className="rounded-xl border border-warm-border bg-[hsl(30_40%_98%)] px-4 py-3">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-400">
                <CalendarClock className="size-3.5" />
                {subscription?.status === 'trialing' ? 'Trial ends' : 'Current period ends'}
              </p>
              <p className="mt-1 font-semibold text-stone-900">
                {formatDate(
                  subscription?.status === 'trialing'
                    ? subscription?.trialEnd
                    : subscription?.currentPeriodEnd
                )}
              </p>
              {subscription?.status === 'trialing' && trialDays !== null && (
                <p className="mt-0.5 text-xs text-stone-500">
                  {trialDays >= 0 ? `${trialDays} day${trialDays === 1 ? '' : 's'} remaining` : 'Trial period ended'}
                </p>
              )}
            </div>
            <div className="rounded-xl border border-warm-border bg-[hsl(30_40%_98%)] px-4 py-3">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-400">
                <IndianRupee className="size-3.5" />
                Collected so far
              </p>
              <p className="mt-1 font-semibold text-stone-900">{formatINR(0)}</p>
              <p className="mt-0.5 text-xs text-stone-500">No payment provider connected</p>
            </div>
          </div>
        </div>
      </section>

      {/* Plans */}
      <section className="mt-8">
        <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-lg font-bold text-stone-900">Available plans</h2>
            <p className="mt-0.5 text-sm text-stone-500">
              Compare what each plan includes. Plan changes are handled personally until online
              billing is live.
            </p>
          </div>
          {!isOwner && (
            <p className="text-xs text-stone-500">Only the restaurant owner can change the plan.</p>
          )}
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          {activePlans.map((p) => {
            const current = subscription?.planId === p.id;
            const featured = p.key === 'ordering';
            return (
              <div
                key={p.id}
                className={`relative flex flex-col rounded-2xl border bg-white p-6 ${
                  current
                    ? 'border-primary/50 ring-2 ring-primary/15'
                    : featured
                      ? 'border-primary/25 shadow-[0_20px_45px_-30px_hsl(25_75%_42%_/_0.5)]'
                      : 'border-warm-border'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-lg font-bold text-stone-900">{p.name}</h3>
                  {current ? (
                    <span className="rounded-full bg-primary px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-primary-foreground">
                      Current plan
                    </span>
                  ) : featured && subscription?.status === 'trialing' ? (
                    <span className="rounded-full bg-sage-soft px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-sage">
                      Most popular
                    </span>
                  ) : null}
                </div>
                <p className="mt-2 min-h-[2.5rem] text-sm leading-relaxed text-stone-500">
                  {p.description}
                </p>
                <p className="mt-4 flex items-baseline gap-1.5">
                  <span className="font-display text-3xl font-extrabold tracking-tight text-stone-900">
                    {formatINR(p.price)}
                  </span>
                  <span className="text-xs text-stone-500">/ {p.interval}</span>
                </p>

                <ul className="mt-5 flex-1 space-y-2">
                  {(p.features ?? []).map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-sm text-stone-700">
                      <Check className="mt-0.5 size-4 shrink-0 text-sage" strokeWidth={2.5} />
                      {feature}
                    </li>
                  ))}
                </ul>

                {current ? (
                  <Button type="button" variant="outline" disabled className="mt-6 w-full rounded-full">
                    Your current plan
                  </Button>
                ) : !isOwner ? (
                  <Button type="button" variant="outline" disabled className="mt-6 w-full rounded-full">
                    Ask the owner
                  </Button>
                ) : paymentsConnected ? (
                  <Button type="button" className="mt-6 w-full rounded-full">
                    Switch to {p.name}
                  </Button>
                ) : (
                  <Button
                    asChild
                    variant="outline"
                    className="mt-6 w-full rounded-full bg-white"
                  >
                    <a
                      href={`mailto:hello@menuquo.in?subject=${encodeURIComponent(
                        `Plan change request — ${restaurant.name}`
                      )}&body=${encodeURIComponent(
                        `Hi MENQUO team,\n\nPlease help us move ${restaurant.name} to the ${p.name} plan (${formatINR(p.price)}/${p.interval}).\n\nThanks,\n${workspace.user.name || ''}`
                      )}`}
                    >
                      Request plan change
                      <ArrowRight className="size-3.5" />
                    </a>
                  </Button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Billing events */}
      <section className="mt-8 rounded-2xl border border-warm-border bg-white shadow-[0_1px_2px_rgb(43_26_18_/_0.03)]">
        <div className="flex flex-col justify-between gap-2 border-b border-warm-border px-5 py-4 sm:flex-row sm:items-center sm:px-6">
          <div className="flex items-center gap-2.5">
            <ReceiptText className="size-4.5 text-primary" />
            <h2 className="font-display text-base font-bold text-stone-900">
              Billing history
            </h2>
          </div>
          <p className="text-xs text-stone-500">
            Every recorded subscription event for {restaurant.name}
          </p>
        </div>

        {events.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <ReceiptText className="mx-auto size-8 text-stone-300" />
            <p className="mt-3 text-sm font-semibold text-stone-800">No billing events yet</p>
            <p className="mt-1 text-xs text-stone-500">
              Events will appear here when your subscription changes.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="border-b border-warm-border text-[11px] uppercase tracking-[0.12em] text-stone-400">
                  <th className="px-5 py-3 font-semibold sm:px-6">Date</th>
                  <th className="px-3 py-3 font-semibold">Event</th>
                  <th className="px-3 py-3 font-semibold">Description</th>
                  <th className="px-3 py-3 text-right font-semibold">Amount</th>
                  <th className="px-5 py-3 text-right font-semibold sm:px-6">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-warm-border/70">
                {events.map((event) => (
                  <tr key={event.id} className="align-top">
                    <td className="whitespace-nowrap px-5 py-3.5 text-xs text-stone-500 sm:px-6">
                      {formatDate(event.createdAt)}
                    </td>
                    <td className="px-3 py-3.5 font-medium text-stone-900">
                      {BILLING_EVENT_LABELS[event.type] || titleCase(event.type)}
                    </td>
                    <td className="max-w-[300px] px-3 py-3.5 text-xs leading-relaxed text-stone-500">
                      {event.description || '—'}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3.5 text-right font-semibold text-stone-900">
                      {formatINR(event.amount)}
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
        Trial records and plan changes are stored in MENQUO. When payments go live, receipts and
        tax invoices will be available here too.{' '}
        <Link href="/pricing" className="font-medium text-primary hover:underline">
          View public pricing
        </Link>
      </p>
    </div>
  );
}
