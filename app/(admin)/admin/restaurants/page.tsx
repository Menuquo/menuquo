import Link from 'next/link';
import { desc, eq, isNull, and, type SQL } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';
import { ExternalLink, Mail, MapPin, Store } from 'lucide-react';
import { db } from '@/lib/db/drizzle';
import {
  plans,
  restaurants,
  subscriptions,
  users,
} from '@/lib/db/schema';
import { PageHeader, EmptyState } from '@/components/menuquo/page-header';
import { StatusPill } from '@/components/menuquo/status-pill';
import { RestaurantStatusSelect } from '@/components/menuquo/admin-controls';
import { requireAdmin } from '@/lib/auth/access';
import { formatDate, formatINR } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Restaurants · Admin' };

const TABS = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'draft', label: 'Draft' },
  { key: 'suspended', label: 'Suspended' },
  { key: 'archived', label: 'Archived' },
] as const;

export default async function AdminRestaurantsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  await requireAdmin();
  const { status: rawStatus } = await searchParams;
  const tab = TABS.some((t) => t.key === rawStatus) ? rawStatus! : 'all';

  const ownerUser = alias(users, 'owner_user');
  const partnerUser = alias(users, 'partner_user');

  const conditions: SQL[] = [isNull(restaurants.deletedAt)];
  if (tab !== 'all') {
    conditions.push(
      eq(restaurants.status, tab as 'active' | 'draft' | 'suspended' | 'archived')
    );
  }

  const rows = await db
    .select({
      restaurant: restaurants,
      ownerEmail: ownerUser.email,
      ownerName: ownerUser.name,
      partnerEmail: partnerUser.email,
      subscriptionStatus: subscriptions.status,
      trialEnd: subscriptions.trialEnd,
      currentPeriodEnd: subscriptions.currentPeriodEnd,
      planName: plans.name,
      planPrice: plans.price,
      relationshipPrice: subscriptions.metadata,
    })
    .from(restaurants)
    .leftJoin(ownerUser, eq(restaurants.ownerId, ownerUser.id))
    .leftJoin(partnerUser, eq(restaurants.partnerId, partnerUser.id))
    .leftJoin(subscriptions, eq(subscriptions.restaurantId, restaurants.id))
    .leftJoin(plans, eq(subscriptions.planId, plans.id))
    .where(and(...conditions))
    .orderBy(desc(restaurants.createdAt), desc(restaurants.id));

  const allRows = await db
    .select({
      id: restaurants.id,
      status: restaurants.status,
      ownerId: restaurants.ownerId,
    })
    .from(restaurants)
    .where(isNull(restaurants.deletedAt));

  const counts = {
    all: allRows.length,
    active: allRows.filter((r) => r.status === 'active').length,
    draft: allRows.filter((r) => r.status === 'draft').length,
    suspended: allRows.filter((r) => r.status === 'suspended').length,
    archived: allRows.filter((r) => r.status === 'archived').length,
  };

  return (
    <div>
      <PageHeader
        eyebrow="Restaurants"
        title="All restaurants"
        description="Every restaurant on MENQUO with its owner, partner attribution, subscription record and public status. Status changes take effect on the public menu immediately."
      />

      <div className="mb-4 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={t.key === 'all' ? '/admin/restaurants' : `/admin/restaurants?status=${t.key}`}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              tab === t.key
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'border border-warm-border bg-white text-stone-600 hover:border-primary/30 hover:text-primary'
            }`}
          >
            {t.label}
            <span
              className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                tab === t.key ? 'bg-white/20' : 'bg-stone-100 text-stone-500'
              }`}
            >
              {counts[t.key]}
            </span>
          </Link>
        ))}
      </div>

      {rows.length === 0 ? (
        <EmptyState
          icon={<Store className="size-5" />}
          title="No restaurants here"
          description={
            tab === 'all'
              ? 'Restaurants created by owners or partners will appear here.'
              : `No restaurants are currently marked “${tab}”.`
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-warm-border bg-white shadow-[0_1px_2px_rgb(43_26_18_/_0.03)]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left text-sm">
              <thead>
                <tr className="border-b border-warm-border bg-[hsl(30_40%_98.5%)] text-[11px] uppercase tracking-[0.12em] text-stone-400">
                  <th className="px-5 py-3 font-semibold sm:px-6">Restaurant</th>
                  <th className="px-3 py-3 font-semibold">Owner</th>
                  <th className="px-3 py-3 font-semibold">Partner attribution</th>
                  <th className="px-3 py-3 font-semibold">Subscription</th>
                  <th className="px-3 py-3 font-semibold">Created</th>
                  <th className="px-5 py-3 text-right font-semibold sm:px-6">Public status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-warm-border/70">
                {rows.map((row) => {
                  const r = row.restaurant;
                  const isPublic = r.status === 'active';
                  return (
                    <tr key={r.id} className="align-top">
                      <td className="px-5 py-4 sm:px-6">
                        <div className="flex items-start gap-3">
                          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 font-display text-xs font-extrabold text-primary">
                            {r.name.slice(0, 1).toUpperCase()}
                          </span>
                          <div className="min-w-0">
                            <p className="font-semibold text-stone-900">{r.name}</p>
                            <p className="mt-0.5 text-xs text-stone-500">/r/{r.slug}</p>
                            {(r.city || r.state) && (
                              <p className="mt-0.5 flex items-center gap-1 text-xs text-stone-400">
                                <MapPin className="size-3" />
                                {[r.city, r.state].filter(Boolean).join(', ')}
                              </p>
                            )}
                            {isPublic && (
                              <Link
                                href={`/r/${r.slug}`}
                                target="_blank"
                                rel="noreferrer"
                                className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                              >
                                View public menu
                                <ExternalLink className="size-3" />
                              </Link>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="px-3 py-4">
                        {r.ownerId ? (
                          <div className="text-xs">
                            <p className="font-medium text-stone-800">
                              {row.ownerName || 'Owner'}
                            </p>
                            <p className="mt-0.5 flex items-center gap-1 text-stone-500">
                              <Mail className="size-3 shrink-0" />
                              {row.ownerEmail || `User #${r.ownerId}`}
                            </p>
                          </div>
                        ) : (
                          <div className="text-xs">
                            <StatusPill status="pending" label="Unclaimed" />
                            <p className="mt-1 text-stone-500">No owner yet</p>
                          </div>
                        )}
                      </td>

                      <td className="px-3 py-4">
                        {r.partnerId || row.partnerEmail ? (
                          <div className="text-xs">
                            <p className="font-medium text-stone-800">
                              {row.partnerEmail || `Partner user #${r.partnerId}`}
                            </p>
                            <p className="mt-0.5 text-stone-500">Attribution only</p>
                          </div>
                        ) : (
                          <span className="text-xs text-stone-400">Direct signup</span>
                        )}
                      </td>

                      <td className="px-3 py-4">
                        {row.subscriptionStatus && row.planName ? (
                          <div className="text-xs">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-medium text-stone-800">{row.planName}</span>
                              <StatusPill status={row.subscriptionStatus} />
                            </div>
                            <p className="mt-1 text-stone-500">
                              List price {formatINR(row.planPrice)}/mo ·{' '}
                              {row.subscriptionStatus === 'trialing'
                                ? `trial ends ${formatDate(row.trialEnd)}`
                                : `period ends ${formatDate(row.currentPeriodEnd)}`}
                            </p>
                          </div>
                        ) : (
                          <span className="text-xs text-stone-400">No subscription</span>
                        )}
                      </td>

                      <td className="whitespace-nowrap px-3 py-4 text-xs text-stone-500">
                        {formatDate(r.createdAt)}
                      </td>

                      <td className="px-5 py-4 text-right sm:px-6">
                        <div className="inline-flex flex-col items-end gap-1.5">
                          <RestaurantStatusSelect
                            restaurantId={r.id}
                            restaurantName={r.name}
                            status={r.status}
                          />
                          <span className="text-[11px] text-stone-400">
                            {isPublic ? 'Live to guests' : 'Hidden from guests'}
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <p className="mt-4 text-xs leading-relaxed text-stone-500">
        Setting a restaurant to “active” publishes its public menu. “Draft”, “suspended” and
        “archived” hide the menu from guests while keeping all data intact.
      </p>
    </div>
  );
}
