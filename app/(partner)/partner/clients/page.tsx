import Link from 'next/link';
import { ArrowRight, Eye, Plus, Store } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageHeader, EmptyState } from '@/components/menuquo/page-header';
import { StatusPill } from '@/components/menuquo/status-pill';
import { requirePartner } from '@/lib/auth/access';
import { computePartnerShare } from '@/lib/auth/roles';
import { getPartnerClients } from '@/lib/data/partner';
import { formatDate, formatINR } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Clients' };

export default async function PartnerClientsPage() {
  const { partner } = await requirePartner();
  const clients = await getPartnerClients(partner.id);

  return (
    <div>
      <PageHeader
        eyebrow="Clients"
        title="Restaurant clients"
        description="Every restaurant you’ve onboarded, the plan they’re on and the monthly share you keep."
        actions={
          <Button asChild className="rounded-full">
            <Link href="/partner/clients/new">
              <Plus className="size-4" />
              Add a client
            </Link>
          </Button>
        }
      />

      {clients.length === 0 ? (
        <EmptyState
          icon={<Store className="size-5" />}
          title="No client restaurants yet"
          description="Onboard a restaurant to set their plan, price and your monthly share. They can claim ownership with a private link."
          action={
            <Button asChild className="rounded-full">
              <Link href="/partner/clients/new">
                <Plus className="size-4" />
                Add your first client
              </Link>
            </Button>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-warm-border bg-white shadow-[0_1px_2px_rgb(43_26_18_/_0.03)]">
          <div className="hidden grid-cols-[1.5fr_0.9fr_0.9fr_0.9fr_auto] gap-4 border-b border-warm-border bg-[hsl(30_40%_98.5%)] px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-400 lg:grid">
            <span>Restaurant</span>
            <span>Subscription</span>
            <span>Customer pays</span>
            <span>You keep</span>
            <span className="sr-only">Open</span>
          </div>

          <ul className="divide-y divide-warm-border/70">
            {clients.map(({ relationship, restaurant, subscription, plan }) => {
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
                    className="group grid gap-3 px-4 py-4 transition-colors hover:bg-[hsl(30_40%_98.5%)] sm:px-6 lg:grid-cols-[1.5fr_0.9fr_0.9fr_0.9fr_auto] lg:items-center lg:gap-4"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 font-display text-sm font-extrabold text-primary">
                        {restaurant.name.slice(0, 1).toUpperCase()}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="truncate text-sm font-semibold text-stone-900">
                            {restaurant.name}
                          </p>
                          <StatusPill status={relationship.status} />
                        </div>
                        <p className="mt-0.5 truncate text-xs text-stone-500">
                          /r/{restaurant.slug}
                          {restaurant.ownerId ? '' : ' · owner hasn’t claimed yet'}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 lg:block">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-stone-400 lg:hidden">
                        Subscription:
                      </span>
                      {subscription ? (
                        <>
                          <StatusPill status={subscription.status} />
                          <p className="mt-1 text-[11px] text-stone-400">
                            {plan?.name ?? 'Plan'} ·{' '}
                            {subscription.status === 'trialing'
                              ? `trial ends ${formatDate(subscription.trialEnd)}`
                              : `renews ${formatDate(subscription.currentPeriodEnd)}`}
                          </p>
                        </>
                      ) : (
                        <span className="text-stone-400">None</span>
                      )}
                    </div>

                    <div>
                      <span className="mr-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-stone-400 lg:hidden">
                        Pays:
                      </span>
                      <span className="text-sm font-semibold text-stone-900">
                        {formatINR(relationship.customerFacingPrice)}
                      </span>
                      <span className="text-xs text-stone-400"> / mo</span>
                    </div>

                    <div>
                      <span className="mr-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-stone-400 lg:hidden">
                        You keep:
                      </span>
                      <span className="text-sm font-semibold text-sage">
                        {formatINR(share)}
                      </span>
                      <span className="text-xs text-stone-400"> / mo</span>
                    </div>

                    <span className="hidden size-8 items-center justify-center rounded-full border border-warm-border text-stone-400 transition-colors group-hover:border-primary/30 group-hover:text-primary lg:inline-flex">
                      <ArrowRight className="size-3.5" />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {clients.length > 0 && (
        <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-stone-500">
          <Eye className="mt-0.5 size-3.5 shrink-0" />
          Customer price and your share are agreed terms — nothing is charged until online payments
          are connected.
        </p>
      )}
    </div>
  );
}
