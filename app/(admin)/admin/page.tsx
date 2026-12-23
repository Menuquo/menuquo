import Link from 'next/link';
import { and, count, desc, eq, isNull } from 'drizzle-orm';
import {
  ArrowRight,
  Activity,
  Building2,
  CreditCard,
  Mail,
  Store,
  Users,
} from 'lucide-react';
import { db } from '@/lib/db/drizzle';
import {
  activityLogs,
  invitations,
  partners,
  restaurants,
  subscriptions,
  users,
} from '@/lib/db/schema';
import { PageHeader } from '@/components/menuquo/page-header';
import { StatusPill } from '@/components/menuquo/status-pill';
import { requireAdmin } from '@/lib/auth/access';
import { formatDate, timeAgo, titleCase } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Admin overview' };

const ACTION_LABELS: Record<string, string> = {
  CREATE_RESTAURANT: 'Restaurant created',
  CREATE_CLIENT_RESTAURANT: 'Partner onboarded a client restaurant',
  CLAIM_RESTAURANT: 'Restaurant claimed by owner',
  ADMIN_SET_RESTAURANT_STATUS: 'Admin changed restaurant status',
  ADMIN_UPDATE_PARTNER_KYC: 'Admin updated partner KYC',
  INVITE_TEAM_MEMBER: 'Team member invited',
  CREATE_QR_CODE: 'QR code created',
  UPDATE_CLIENT_TERMS: 'Partner updated client terms',
};

export default async function AdminOverviewPage() {
  await requireAdmin();

  const [
    userRows,
    restaurantRows,
    partnerRows,
    activeSubRows,
    trialSubRows,
    unclaimedRows,
    pendingInviteRows,
    recentRestaurants,
    recentLogs,
  ] = await Promise.all([
    db.select({ count: count() }).from(users).where(isNull(users.deletedAt)),
    db.select({ count: count() }).from(restaurants).where(isNull(restaurants.deletedAt)),
    db.select({ count: count() }).from(partners),
    db
      .select({ count: count() })
      .from(subscriptions)
      .where(eq(subscriptions.status, 'active')),
    db
      .select({ count: count() })
      .from(subscriptions)
      .where(eq(subscriptions.status, 'trialing')),
    db
      .select({ count: count() })
      .from(restaurants)
      .where(and(isNull(restaurants.ownerId), isNull(restaurants.deletedAt))),
    db
      .select({ count: count() })
      .from(invitations)
      .where(eq(invitations.status, 'pending')),
    db
      .select()
      .from(restaurants)
      .where(isNull(restaurants.deletedAt))
      .orderBy(desc(restaurants.createdAt), desc(restaurants.id))
      .limit(5),
    db
      .select({
        id: activityLogs.id,
        action: activityLogs.action,
        createdAt: activityLogs.createdAt,
        metadata: activityLogs.metadata,
        userName: users.name,
        userEmail: users.email,
        restaurantName: restaurants.name,
      })
      .from(activityLogs)
      .leftJoin(users, eq(activityLogs.userId, users.id))
      .leftJoin(restaurants, eq(activityLogs.restaurantId, restaurants.id))
      .orderBy(desc(activityLogs.createdAt), desc(activityLogs.id))
      .limit(8),
  ]);

  const stats = [
    {
      label: 'Restaurants',
      value: restaurantRows[0]?.count ?? 0,
      hint: `${unclaimedRows[0]?.count ?? 0} awaiting owner claim`,
      icon: Store,
      href: '/admin/restaurants',
    },
    {
      label: 'Partners',
      value: partnerRows[0]?.count ?? 0,
      hint: 'Attributed partner accounts',
      icon: Building2,
      href: '/admin/partners',
    },
    {
      label: 'Active subscriptions',
      value: (activeSubRows[0]?.count ?? 0) + (trialSubRows[0]?.count ?? 0),
      hint: `${activeSubRows[0]?.count ?? 0} active · ${trialSubRows[0]?.count ?? 0} on trial`,
      icon: CreditCard,
      href: '/admin/restaurants',
    },
    {
      label: 'Users',
      value: userRows[0]?.count ?? 0,
      hint: `${pendingInviteRows[0]?.count ?? 0} pending invitation${(pendingInviteRows[0]?.count ?? 0) === 1 ? '' : 's'}`,
      icon: Users,
      href: '/admin/invitations',
    },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="Platform operations"
        title="Admin overview"
        description="Restaurants, partners, subscriptions and invitations across MENQUO."
      />

      {/* Honest billing note */}
      <div className="mb-6 rounded-2xl border border-warm-border bg-white px-4 py-3 text-xs leading-relaxed text-stone-500 shadow-[0_1px_2px_rgb(43_26_18/0.03)]">
        <span className="font-semibold text-stone-700">Billing status:</span> no payment provider is
        connected. Subscription statuses and billing events shown here are records in MENQUO, not
        proof of payment collected.
      </div>

      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="group rounded-2xl border border-warm-border bg-white p-4 shadow-[0_1px_2px_rgb(43_26_18_/_0.03)] transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-[0_16px_35px_-22px_rgb(43_26_18_/_0.35)] sm:p-5"
          >
            <div className="flex items-center justify-between">
              <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                <stat.icon className="size-4.5" />
              </span>
              <ArrowRight className="size-4 text-stone-300 transition-all group-hover:translate-x-0.5 group-hover:text-primary" />
            </div>
            <p className="mt-4 font-display text-3xl font-extrabold tracking-tight text-stone-900">
              {stat.value}
            </p>
            <p className="mt-0.5 text-sm font-semibold text-stone-700">{stat.label}</p>
            <p className="mt-0.5 hidden text-xs text-stone-500 sm:block">{stat.hint}</p>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <section className="overflow-hidden rounded-2xl border border-warm-border bg-white shadow-[0_1px_2px_rgb(43_26_18_/_0.03)]">
          <div className="flex items-center justify-between gap-3 border-b border-warm-border px-5 py-4 sm:px-6">
            <h2 className="font-display text-base font-bold text-stone-900">
              Newest restaurants
            </h2>
            <Link
              href="/admin/restaurants"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              Manage all
              <ArrowRight className="size-3" />
            </Link>
          </div>
          {recentRestaurants.length === 0 ? (
            <p className="px-6 py-10 text-center text-sm text-stone-500">No restaurants yet.</p>
          ) : (
            <ul className="divide-y divide-warm-border/70">
              {recentRestaurants.map((restaurant) => (
                <li
                  key={restaurant.id}
                  className="flex items-center gap-3 px-5 py-3.5 sm:px-6"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 font-display text-xs font-extrabold text-primary">
                    {restaurant.name.slice(0, 1).toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-semibold text-stone-900">
                        {restaurant.name}
                      </p>
                      <StatusPill status={restaurant.status} />
                      {!restaurant.ownerId && (
                        <StatusPill status="pending" label="Unclaimed" />
                      )}
                    </div>
                    <p className="mt-0.5 truncate text-xs text-stone-500">
                      /r/{restaurant.slug} · added {formatDate(restaurant.createdAt)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="overflow-hidden rounded-2xl border border-warm-border bg-white shadow-[0_1px_2px_rgb(43_26_18_/_0.03)]">
          <div className="flex items-center gap-2.5 border-b border-warm-border px-5 py-4 sm:px-6">
            <Activity className="size-4.5 text-primary" />
            <h2 className="font-display text-base font-bold text-stone-900">Recent platform activity</h2>
          </div>
          {recentLogs.length === 0 ? (
            <p className="px-6 py-10 text-center text-sm text-stone-500">No activity yet.</p>
          ) : (
            <ul className="divide-y divide-warm-border/70">
              {recentLogs.map((log) => (
                <li key={log.id} className="px-5 py-3 sm:px-6">
                  <p className="text-sm font-medium text-stone-800">
                    {ACTION_LABELS[log.action] || titleCase(log.action)}
                  </p>
                  <p className="mt-0.5 text-xs text-stone-500">
                    {[log.restaurantName, log.userName || log.userEmail, timeAgo(log.createdAt)]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {[
          {
            href: '/admin/restaurants',
            icon: Store,
            title: 'Restaurants',
            body: 'Activate, suspend or archive restaurant menus.',
          },
          {
            href: '/admin/partners',
            icon: Building2,
            title: 'Partners',
            body: 'Review partner businesses and update KYC status.',
          },
          {
            href: '/admin/invitations',
            icon: Mail,
            title: 'Invitations',
            body: 'See claim and team invitations in circulation.',
          },
        ].map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="group flex items-start gap-3 rounded-2xl border border-warm-border bg-white p-4 transition-colors hover:border-primary/30"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <item.icon className="size-4.5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-stone-900 group-hover:text-primary">
                {item.title}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-stone-500">{item.body}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
