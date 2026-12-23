import Link from 'next/link';
import { desc, eq } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';
import { Clock, ExternalLink, Mail } from 'lucide-react';
import { db } from '@/lib/db/drizzle';
import { invitations, partners, restaurants, users } from '@/lib/db/schema';
import { PageHeader, EmptyState } from '@/components/menuquo/page-header';
import { StatusPill } from '@/components/menuquo/status-pill';
import { requireAdmin } from '@/lib/auth/access';
import { formatDate, formatDateTime, titleCase } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Invitations · Admin' };

const TYPE_LABELS: Record<string, string> = {
  partner_to_restaurant: 'Owner claim',
  owner_to_staff: 'Team invitation',
  partner_to_staff: 'Partner team invitation',
};

const TABS = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'accepted', label: 'Accepted' },
  { key: 'expired', label: 'Expired' },
] as const;

export default async function AdminInvitationsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  await requireAdmin();
  const { status: rawStatus } = await searchParams;
  const tab = TABS.some((t) => t.key === rawStatus) ? rawStatus! : 'all';

  const inviter = alias(users, 'inviter_user');

  const rows = await db
    .select({
      invitation: invitations,
      restaurantName: restaurants.name,
      restaurantSlug: restaurants.slug,
      partnerCompany: partners.companyName,
      inviterEmail: inviter.email,
    })
    .from(invitations)
    .leftJoin(restaurants, eq(invitations.restaurantId, restaurants.id))
    .leftJoin(partners, eq(invitations.partnerId, partners.id))
    .leftJoin(inviter, eq(invitations.invitedBy, inviter.id))
    .orderBy(desc(invitations.createdAt), desc(invitations.id));

  const now = Date.now();
  const effectiveStatus = (row: (typeof rows)[number]) => {
    const inv = row.invitation;
    if (inv.status === 'pending' && inv.expiresAt.getTime() <= now) return 'expired';
    return inv.status;
  };

  const counts = {
    all: rows.length,
    pending: rows.filter((r) => effectiveStatus(r) === 'pending').length,
    accepted: rows.filter((r) => effectiveStatus(r) === 'accepted').length,
    expired: rows.filter((r) => effectiveStatus(r) === 'expired').length,
  };

  const visible =
    tab === 'all' ? rows : rows.filter((row) => effectiveStatus(row) === tab);

  return (
    <div>
      <PageHeader
        eyebrow="Invitations"
        title="Claim &amp; team invitations"
        description="Private links that let restaurant owners claim their restaurant or let team members join. MENQUO does not send emails yet, so inviters share these links directly."
      />

      <div className="mb-4 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={t.key === 'all' ? '/admin/invitations' : `/admin/invitations?status=${t.key}`}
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

      {visible.length === 0 ? (
        <EmptyState
          icon={<Mail className="size-5" />}
          title="No invitations here"
          description={
            tab === 'all'
              ? 'When partners onboard restaurants or owners invite staff, their invitations appear here.'
              : `No invitations are currently “${tab}”.`
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-warm-border bg-white shadow-[0_1px_2px_rgb(43_26_18_/_0.03)]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead>
                <tr className="border-b border-warm-border bg-[hsl(30_40%_98.5%)] text-[11px] uppercase tracking-[0.12em] text-stone-400">
                  <th className="px-5 py-3 font-semibold sm:px-6">Invitee</th>
                  <th className="px-3 py-3 font-semibold">Type</th>
                  <th className="px-3 py-3 font-semibold">Restaurant / partner</th>
                  <th className="px-3 py-3 font-semibold">Invited by</th>
                  <th className="px-3 py-3 font-semibold">Dates</th>
                  <th className="px-5 py-3 text-right font-semibold sm:px-6">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-warm-border/70">
                {visible.map((row) => {
                  const inv = row.invitation;
                  const status = effectiveStatus(row);
                  const isExpiredPending =
                    inv.status === 'pending' && inv.expiresAt.getTime() <= now;
                  return (
                    <tr key={inv.id} className="align-top">
                      <td className="px-5 py-3.5 sm:px-6">
                        <p className="font-medium text-stone-900">{inv.email}</p>
                        <p className="mt-0.5 text-xs capitalize text-stone-500">
                          {titleCase(inv.role)}
                        </p>
                      </td>
                      <td className="px-3 py-3.5">
                        <span className="inline-flex rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-semibold text-stone-600">
                          {TYPE_LABELS[inv.type] || titleCase(inv.type)}
                        </span>
                      </td>
                      <td className="px-3 py-3.5 text-xs">
                        {row.restaurantName ? (
                          <p className="font-medium text-stone-800">{row.restaurantName}</p>
                        ) : (
                          <p className="text-stone-400">No restaurant</p>
                        )}
                        {row.partnerCompany && (
                          <p className="mt-0.5 text-stone-500">via {row.partnerCompany}</p>
                        )}
                      </td>
                      <td className="px-3 py-3.5 text-xs text-stone-500">
                        {row.inviterEmail || '—'}
                      </td>
                      <td className="px-3 py-3.5 text-xs text-stone-500">
                        <p>Invited {formatDate(inv.createdAt)}</p>
                        <p className="mt-0.5 flex items-center gap-1 text-stone-400">
                          <Clock className="size-3" />
                          {inv.acceptedAt
                            ? `Accepted ${formatDateTime(inv.acceptedAt)}`
                            : isExpiredPending
                              ? `Expired ${formatDate(inv.expiresAt)}`
                              : `Expires ${formatDate(inv.expiresAt)}`}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 text-right sm:px-6">
                        <div className="inline-flex flex-col items-end gap-1.5">
                          <StatusPill status={status} />
                          {status === 'pending' && (
                            <Link
                              href={`/invite/${inv.token}`}
                              target="_blank"
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
                            >
                              Open link
                              <ExternalLink className="size-3" />
                            </Link>
                          )}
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
        Claim links transfer ownership of an unclaimed restaurant to the matching owner email.
        Team invites grant manager or staff access only — never ownership.
      </p>
    </div>
  );
}
