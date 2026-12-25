import Link from 'next/link';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  ExternalLink,
  Flame,
  Image as ImageIcon,
  QrCode,
  Store,
  UtensilsCrossed,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CopyButton } from '@/components/menuquo/copy-button';
import { PageHeader } from '@/components/menuquo/page-header';
import { StatusPill } from '@/components/menuquo/status-pill';
import { requireWorkspace } from '@/lib/auth/access';
import { accessLabel } from '@/lib/auth/roles';
import {
  getDashboardSummary,
  getRestaurantActivity,
  getRestaurantQrCodes,
} from '@/lib/data/workspace';
import { formatDate, formatINR, publicMenuUrl, timeAgo, titleCase } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Overview' };

function daysLeft(date: Date | null | undefined) {
  if (!date) return null;
  return Math.ceil((new Date(date).getTime() - Date.now()) / (24 * 60 * 60 * 1000));
}

export default async function DashboardOverviewPage() {
  const workspace = await requireWorkspace('view');
  const { restaurant, subscription, plan, user, access } = workspace;

  const [summary, recentActivity, qrs] = await Promise.all([
    getDashboardSummary(restaurant.id),
    getRestaurantActivity(restaurant.id, 6),
    getRestaurantQrCodes(restaurant.id),
  ]);

  const primaryQr = qrs.find((qr) => qr.type === 'menu') ?? qrs[0] ?? null;
  const canEdit = access !== 'staff' && access !== 'viewer';
  const firstName = (user.name || 'there').split(' ')[0];
  const trialDays = subscription?.status === 'trialing' ? daysLeft(subscription.trialEnd) : null;
  const menuUrl = publicMenuUrl(restaurant.slug);
  const isPublished = restaurant.status === 'active';

  const stats = [
    {
      label: 'Menu items',
      value: summary.itemCount,
      hint: `${summary.availableCount} available · ${summary.soldOutCount} sold out`,
      icon: UtensilsCrossed,
      href: '/dashboard/menu',
    },
    {
      label: 'Categories',
      value: summary.categoryCount,
      hint: 'Organised sections on your menu',
      icon: ImageIcon,
      href: '/dashboard/menu',
    },
    {
      label: 'QR scans',
      value: summary.totalScans,
      hint: `${summary.qrCount} active QR code${summary.qrCount === 1 ? '' : 's'}`,
      icon: QrCode,
      href: '/dashboard/qr',
    },
    {
      label: 'Team members',
      value: summary.teamCount,
      hint: 'People with access to this restaurant',
      icon: Users,
      href: '/dashboard/team',
    },
  ];

  return (
    <div>
      <PageHeader
        eyebrow={`${accessLabel(access)} workspace`}
        title={`Welcome back, ${firstName}`}
        description={`Here’s what’s happening at ${restaurant.name}.`}
        actions={
          <>
            {isPublished ? (
              <Button asChild variant="outline" className="rounded-full bg-white">
                <Link href={`/r/${restaurant.slug}`} target="_blank" rel="noreferrer">
                  <ExternalLink className="size-4" />
                  View public menu
                </Link>
              </Button>
            ) : (
              <Button asChild variant="outline" className="rounded-full bg-white">
                <Link href="/dashboard/profile">
                  <Store className="size-4" />
                  Restaurant profile
                </Link>
              </Button>
            )}
            {canEdit && (
              <Button asChild className="rounded-full">
                <Link href="/dashboard/menu">
                  <UtensilsCrossed className="size-4" />
                  Manage menu
                </Link>
              </Button>
            )}
          </>
        }
      />

      {/* Restaurant status ribbon */}
      {!isPublished && (
        <div className="mb-5 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <AlertTriangle className="mt-0.5 size-4.5 shrink-0" />
          <div className="flex-1">
            <p className="font-semibold">Your public menu is not live yet</p>
            <p className="mt-0.5 text-amber-800/80">
              The restaurant is currently marked as “{titleCase(restaurant.status)}”. An admin
              needs to activate it before guests can scan and browse.
            </p>
          </div>
        </div>
      )}

      {/* Subscription ribbon */}
      {subscription && (
        <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-warm-border bg-white p-4 shadow-[0_1px_2px_rgb(43_26_18_/_0.03)] sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span
              className={`mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl ${
                subscription.status === 'active'
                  ? 'bg-sage-soft text-sage'
                  : subscription.status === 'trialing'
                    ? 'bg-primary/10 text-primary'
                    : 'bg-stone-100 text-stone-500'
              }`}
            >
              {subscription.status === 'active' ? (
                <CheckCircle2 className="size-4.5" />
              ) : (
                <Clock className="size-4.5" />
              )}
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-semibold text-stone-900">
                  {plan?.name ?? 'Your'} plan
                </p>
                <StatusPill status={subscription.status} />
              </div>
              <p className="mt-1 text-xs leading-relaxed text-stone-500">
                {subscription.status === 'trialing' && subscription.trialEnd ? (
                  trialDays !== null && trialDays >= 0 ? (
                    <>
                      {trialDays} day{trialDays === 1 ? '' : 's'} left in your free trial · ends{' '}
                      {formatDate(subscription.trialEnd)}. No payment was collected.
                    </>
                  ) : (
                    <>Your free trial ended on {formatDate(subscription.trialEnd)}. Online payments are not connected yet.</>
                  )
                ) : subscription.status === 'active' ? (
                  <>
                    {formatINR(plan?.price)} / month · Current period ends{' '}
                    {formatDate(subscription.currentPeriodEnd)}. Online payments are not connected yet.
                  </>
                ) : (
                  <>Renews {formatDate(subscription.currentPeriodEnd)} · status “{titleCase(subscription.status)}”.</>
                )}
              </p>
            </div>
          </div>
          <Button asChild variant="outline" size="sm" className="shrink-0 rounded-full bg-white">
            <Link href="/dashboard/billing">
              Plan &amp; billing
              <ArrowRight className="size-3.5" />
            </Link>
          </Button>
        </div>
      )}

      {/* Stats */}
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
        {/* Quick actions / menu health */}
        <div className="space-y-6">
          <section className="rounded-2xl border border-warm-border bg-white p-5 shadow-[0_1px_2px_rgb(43_26_18_/_0.03)] sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-stone-900">Quick actions</h2>
                <p className="mt-0.5 text-sm text-stone-500">The things you’ll do most often.</p>
              </div>
              {canEdit && (
                <Button asChild variant="ghost" size="sm" className="rounded-full">
                  <Link href="/dashboard/menu">
                    Open menu
                    <ArrowRight className="size-3.5" />
                  </Link>
                </Button>
              )}
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <Link
                href="/dashboard/menu"
                className="group flex items-start gap-3 rounded-xl border border-warm-border bg-[hsl(30_40%_98%)] p-4 transition-colors hover:border-primary/30 hover:bg-white"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Flame className="size-4.5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-stone-900">
                    {canEdit ? 'Update prices or sold-out items' : 'Browse the menu'}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-stone-500">
                    {canEdit
                      ? 'Changes go live on your public menu instantly.'
                      : 'You have view-only access to this restaurant.'}
                  </p>
                </div>
              </Link>

              <Link
                href="/dashboard/qr"
                className="group flex items-start gap-3 rounded-xl border border-warm-border bg-[hsl(30_40%_98%)] p-4 transition-colors hover:border-primary/30 hover:bg-white"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-sage-soft text-sage">
                  <QrCode className="size-4.5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-stone-900">Download QR codes</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-stone-500">
                    Print-ready PNGs for tables and the entrance.
                  </p>
                </div>
              </Link>

              <Link
                href="/dashboard/team"
                className="group flex items-start gap-3 rounded-xl border border-warm-border bg-[hsl(30_40%_98%)] p-4 transition-colors hover:border-primary/30 hover:bg-white"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                  <Users className="size-4.5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-stone-900">Invite your team</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-stone-500">
                    Add managers and staff with the right access.
                  </p>
                </div>
              </Link>

              <Link
                href="/dashboard/profile"
                className="group flex items-start gap-3 rounded-xl border border-warm-border bg-[hsl(30_40%_98%)] p-4 transition-colors hover:border-primary/30 hover:bg-white"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                  <Store className="size-4.5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-stone-900">Polish restaurant profile</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-stone-500">
                    Cover photo, description, address and contact info.
                  </p>
                </div>
              </Link>
            </div>
          </section>

          <section className="rounded-2xl border border-warm-border bg-white p-5 shadow-[0_1px_2px_rgb(43_26_18_/_0.03)] sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold text-stone-900">Recent activity</h2>
              <Button asChild variant="ghost" size="sm" className="rounded-full">
                <Link href="/dashboard/activity">
                  <Activity className="size-3.5" />
                  View all
                </Link>
              </Button>
            </div>
            {recentActivity.length === 0 ? (
              <p className="mt-4 rounded-xl border border-dashed border-warm-border px-4 py-6 text-center text-sm text-stone-500">
                No activity yet. Changes you make will show up here.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-warm-border/70">
                {recentActivity.map((log) => (
                  <li key={log.id} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                    <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-stone-100 text-stone-500">
                      <Activity className="size-3.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-stone-800">
                        {titleCase(log.action)}
                      </p>
                      <p className="mt-0.5 text-xs text-stone-500">
                        {log.userName || log.userEmail || 'System'} · {timeAgo(log.createdAt)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* Right column: QR preview + public link */}
        <div className="space-y-6">
          <section className="rounded-2xl border border-warm-border bg-white p-5 shadow-[0_1px_2px_rgb(43_26_18_/_0.03)] sm:p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-stone-900">Your menu QR</h2>
              <Button asChild variant="ghost" size="sm" className="rounded-full">
                <Link href="/dashboard/qr">
                  Manage
                  <ArrowRight className="size-3.5" />
                </Link>
              </Button>
            </div>

            {primaryQr ? (
              <div className="mt-5 flex flex-col items-center">
                <div className="rounded-2xl border border-warm-border bg-white p-3 shadow-[0_10px_30px_-18px_rgb(43_26_18_/_0.35)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={primaryQr.qrDataUrl}
                    alt={`QR code for ${restaurant.name}`}
                    className="size-40 rounded-lg object-contain"
                  />
                </div>
                <p className="mt-3 text-sm font-semibold text-stone-900">
                  {primaryQr.label || 'Main menu QR'}
                </p>
                <p className="mt-0.5 text-center text-xs text-stone-500">
                  {primaryQr.scanCount} scan{primaryQr.scanCount === 1 ? '' : 's'} so far · always
                  points to your latest menu
                </p>
                <div className="mt-4 flex w-full flex-col gap-2">
                  <div className="flex items-center gap-2 rounded-xl border border-warm-border bg-[hsl(30_40%_98%)] px-3 py-2">
                    <span className="min-w-0 flex-1 truncate font-mono text-[11px] text-stone-600">
                      {menuUrl}
                    </span>
                    <CopyButton value={menuUrl} label="Copy" variant="ghost" size="sm" />
                  </div>
                  <Button asChild variant="outline" size="sm" className="w-full rounded-full bg-white">
                    <Link href="/dashboard/qr">
                      Download &amp; print
                      <ArrowRight className="size-3.5" />
                    </Link>
                  </Button>
                </div>
              </div>
            ) : (
              <div className="mt-5 rounded-xl border border-dashed border-warm-border p-6 text-center">
                <QrCode className="mx-auto size-8 text-stone-300" />
                <p className="mt-3 text-sm font-semibold text-stone-800">No QR code yet</p>
                <p className="mt-1 text-xs text-stone-500">
                  Generate your first QR code and put it on the tables.
                </p>
                <Button asChild size="sm" className="mt-4 rounded-full">
                  <Link href="/dashboard/qr">Create QR code</Link>
                </Button>
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-warm-border bg-[hsl(30_40%_98%)] p-5">
            <h3 className="text-sm font-semibold text-stone-900">Menu status</h3>
            <dl className="mt-3 space-y-2.5 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-stone-500">Public page</dt>
                <dd>
                  <StatusPill status={isPublished ? 'active' : restaurant.status} label={isPublished ? 'Live' : titleCase(restaurant.status)} />
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-stone-500">Menu link</dt>
                <dd className="truncate font-mono text-xs text-stone-700">/r/{restaurant.slug}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-stone-500">Currency</dt>
                <dd className="font-medium text-stone-800">{restaurant.currency} (₹)</dd>
              </div>
            </dl>
          </section>
        </div>
      </div>
    </div>
  );
}
