import Link from 'next/link';
import { notFound } from 'next/navigation';
import { asc, eq } from 'drizzle-orm';
import {
  ArrowLeft,
  Building2,
  CalendarClock,
  ExternalLink,
  Globe,
  Info,
  MapPin,
  Phone,
  ReceiptText,
  ShieldCheck,
  Store,
  UserRound,
} from 'lucide-react';
import { db } from '@/lib/db/drizzle';
import { plans as plansTable } from '@/lib/db/schema';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/menuquo/page-header';
import { StatusPill } from '@/components/menuquo/status-pill';
import {
  ClientInvitePanel,
  ClientTermsForm,
  OpenWorkspaceButton,
} from '@/components/menuquo/partner-forms';
import { requirePartner } from '@/lib/auth/access';
import { computePartnerShare, partnerCanManageRestaurant } from '@/lib/auth/roles';
import { getPartnerClient, getPendingPartnerInvite } from '@/lib/data/partner';
import { formatDate, formatINR, inviteUrl, publicMenuUrl, titleCase } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Client details' };

export default async function PartnerClientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const relationshipId = Number(id);
  if (!Number.isInteger(relationshipId) || relationshipId <= 0) notFound();

  const { partner } = await requirePartner();
  const row = await getPartnerClient(partner.id, relationshipId);
  if (!row) notFound();

  const { relationship, restaurant, subscription, plan } = row;

  const [planRows, pendingInvite] = await Promise.all([
    db
      .select()
      .from(plansTable)
      .where(eq(plansTable.isActive, true))
      .orderBy(asc(plansTable.sortOrder)),
    restaurant.ownerId ? Promise.resolve(null) : getPendingPartnerInvite(restaurant.id, partner.id),
  ]);

  const plans = planRows.map((p) => ({
    id: p.id,
    key: p.key,
    name: p.name,
    price: p.price,
    interval: p.interval,
  }));

  const claimed = restaurant.ownerId !== null;
  const canManageNow = partnerCanManageRestaurant(
    relationship.status,
    relationship.retainsManagementAccess
  );
  const customerPrice = Number(relationship.customerFacingPrice ?? 0);
  const partnerShare = computePartnerShare({
    customerFacingPrice: customerPrice,
    commissionType: relationship.commissionType === 'percentage' ? 'percentage' : 'fixed_fee',
    commissionValue: Number(relationship.commissionValue),
  });
  const menquoShare = Math.max(0, Math.round((customerPrice - partnerShare) * 100) / 100);

  const pendingUsable =
    pendingInvite && pendingInvite.expiresAt.getTime() > Date.now() ? pendingInvite : null;

  return (
    <div>
      <Link
        href="/partner/clients"
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 transition-colors hover:text-primary"
      >
        <ArrowLeft className="size-3.5" />
        Back to clients
      </Link>

      <PageHeader
        eyebrow="Client restaurant"
        title={restaurant.name}
        description={`/r/${restaurant.slug} · Onboarded ${formatDate(relationship.createdAt)}`}
        actions={
          <>
            {restaurant.status === 'active' && (
              <Button asChild variant="outline" className="rounded-full bg-white">
                <a
                  href={`/r/${restaurant.slug}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <ExternalLink className="size-4" />
                  Public menu
                </a>
              </Button>
            )}
            {canManageNow && (
              <OpenWorkspaceButton restaurantId={restaurant.id} />
            )}
          </>
        }
      />

      {/* Status ribbon */}
      <div className="mb-5 flex flex-wrap items-center gap-2 rounded-2xl border border-warm-border bg-white px-4 py-3 shadow-[0_1px_2px_rgb(43_26_18_/_0.03)]">
        <span className="text-xs font-semibold text-stone-500">Attribution</span>
        <StatusPill status={relationship.status} />
        {claimed ? (
          <StatusPill status="accepted" label="Owner claimed" />
        ) : (
          <StatusPill status="pending" label="Waiting for owner to claim" />
        )}
        <span className="text-xs text-stone-400">·</span>
        <span className="inline-flex items-center gap-1 text-xs text-stone-500">
          <ShieldCheck className="size-3.5 text-primary" />
          {canManageNow
            ? 'You can open and manage this restaurant'
            : 'Delegated management access is off'}
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
        <div className="space-y-6">
          {/* Claim panel */}
          {!claimed ? (
            <ClientInvitePanel
              relationshipId={relationship.id}
              ownerEmail={restaurant.email || pendingInvite?.email || 'the restaurant owner'}
              initialUrl={pendingUsable ? inviteUrl(pendingUsable.token) : null}
              hasPendingInvite={Boolean(pendingUsable)}
            />
          ) : (
            <section className="rounded-2xl border border-sage/25 bg-sage-soft p-5">
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-sage ring-1 ring-sage/20">
                  <UserRound className="size-5" />
                </span>
                <div>
                  <h3 className="font-display text-base font-bold text-stone-900">
                    Claimed by the restaurant owner
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[hsl(145_55%_24%)]">
                    Ownership transferred on {formatDate(relationship.claimedAt ?? restaurant.updatedAt)}.
                    Your attribution, commercial terms and billing history for this restaurant stay
                    exactly as agreed.
                  </p>
                </div>
              </div>
            </section>
          )}

          {/* Restaurant details */}
          <section className="rounded-2xl border border-warm-border bg-white p-5 shadow-[0_1px_2px_rgb(43_26_18_/_0.03)] sm:p-6">
            <div className="flex items-center gap-2.5">
              <Store className="size-4.5 text-primary" />
              <h2 className="font-display text-base font-bold text-stone-900">Restaurant details</h2>
            </div>
            {restaurant.description && (
              <p className="mt-3 text-sm leading-relaxed text-stone-600">{restaurant.description}</p>
            )}
            <dl className="mt-4 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
              <div className="flex items-start gap-2">
                <span className="sr-only">Menu link</span>
                <Globe className="mt-0.5 size-4 shrink-0 text-stone-400" />
                <div className="min-w-0">
                  <dt className="text-xs text-stone-400">Menu page</dt>
                  <dd className="truncate font-medium text-stone-800">
                    {publicMenuUrl(restaurant.slug).replace(/^https?:\/\//, '')}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <span className="sr-only">Status</span>
                <Building2 className="mt-0.5 size-4 shrink-0 text-stone-400" />
                <div>
                  <dt className="text-xs text-stone-400">Public page status</dt>
                  <dd className="mt-0.5">
                    <StatusPill status={restaurant.status} />
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <span className="sr-only">Phone</span>
                <Phone className="mt-0.5 size-4 shrink-0 text-stone-400" />
                <div>
                  <dt className="text-xs text-stone-400">Phone</dt>
                  <dd className="font-medium text-stone-800">{restaurant.phone || 'Not added'}</dd>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <span className="sr-only">Address</span>
                <MapPin className="mt-0.5 size-4 shrink-0 text-stone-400" />
                <div>
                  <dt className="text-xs text-stone-400">Location</dt>
                  <dd className="font-medium text-stone-800">
                    {[restaurant.address, restaurant.city, restaurant.state, restaurant.postalCode]
                      .filter(Boolean)
                      .join(', ') || 'Not added'}
                  </dd>
                </div>
              </div>
            </dl>
          </section>

          {/* Commercial terms */}
          <section className="rounded-2xl border border-warm-border bg-white p-5 shadow-[0_1px_2px_rgb(43_26_18_/_0.03)] sm:p-6">
            <div className="flex items-center gap-2.5">
              <ReceiptText className="size-4.5 text-primary" />
              <h2 className="font-display text-base font-bold text-stone-900">
                Commercial terms
              </h2>
            </div>
            <p className="mt-1 text-sm leading-relaxed text-stone-500">
              What {restaurant.name} pays each month, what you keep, and MENQUO&apos;s share. These
              are agreed terms only — no payment is collected until online billing is connected.
            </p>
            <div className="mt-4">
              <ClientTermsForm
                relationshipId={relationship.id}
                plans={plans}
                claimed={claimed}
                initialCustomerPrice={customerPrice}
                initialPartnerShare={partnerShare}
                initialPlanId={subscription?.planId ?? plan?.id ?? null}
                initialRetains={relationship.retainsManagementAccess}
                canEdit
              />
            </div>
          </section>
        </div>

        {/* Right rail */}
        <div className="space-y-6">
          <section className="rounded-2xl border border-warm-border bg-white p-5 shadow-[0_1px_2px_rgb(43_26_18_/_0.03)] sm:p-6">
            <div className="flex items-center gap-2.5">
              <CalendarClock className="size-4.5 text-primary" />
              <h2 className="font-display text-base font-bold text-stone-900">Subscription</h2>
            </div>
            {subscription ? (
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-stone-500">Status</dt>
                  <dd>
                    <StatusPill status={subscription.status} />
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-stone-500">Plan</dt>
                  <dd className="font-semibold text-stone-900">{plan?.name ?? '—'}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-stone-500">
                    {subscription.status === 'trialing' ? 'Trial ends' : 'Current period ends'}
                  </dt>
                  <dd className="font-medium text-stone-800">
                    {formatDate(
                      subscription.status === 'trialing'
                        ? subscription.trialEnd
                        : subscription.currentPeriodEnd
                    )}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 border-t border-warm-border/70 pt-3">
                  <dt className="text-stone-500">Customer pays</dt>
                  <dd className="font-semibold text-stone-900">
                    {formatINR(customerPrice)}
                    <span className="text-xs font-normal text-stone-400"> / mo</span>
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-stone-500">Your share</dt>
                  <dd className="font-semibold text-sage">
                    {formatINR(partnerShare)}
                    <span className="text-xs font-normal text-stone-400"> / mo</span>
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-stone-500">MENQUO share</dt>
                  <dd className="font-semibold text-stone-900">
                    {formatINR(menquoShare)}
                    <span className="text-xs font-normal text-stone-400"> / mo</span>
                  </dd>
                </div>
              </dl>
            ) : (
              <p className="mt-4 text-sm text-stone-500">No subscription record yet.</p>
            )}
            <div className="mt-4 flex items-start gap-2 rounded-xl bg-amber-50 px-3.5 py-3 text-xs leading-relaxed text-amber-900 ring-1 ring-amber-200">
              <Info className="mt-0.5 size-3.5 shrink-0" />
              <p>
                Online payments are not connected. No amount has been charged or paid out — the
                figures above are agreed terms and projections.
              </p>
            </div>
          </section>

          <section className="rounded-2xl border border-warm-border bg-[hsl(30_40%_98%)] p-5 text-xs leading-relaxed text-stone-600">
            <h3 className="text-sm font-semibold text-stone-900">How claiming works</h3>
            <ul className="mt-2 space-y-2">
              <li>
                <span className="font-medium text-stone-800">While unclaimed:</span> you can open
                the dashboard, edit the menu, QR codes and profile.
              </li>
              <li>
                <span className="font-medium text-stone-800">When the owner claims:</span> full
                ownership and billing control transfer to them. Your attribution stays.
              </li>
              <li>
                <span className="font-medium text-stone-800">After claim:</span>{' '}
                {relationship.retainsManagementAccess
                  ? 'you keep delegated management access until the owner turns it off.'
                  : 'you do not have dashboard access unless the owner grants it.'}
              </li>
            </ul>
            <p className="mt-3 border-t border-warm-border/70 pt-3 text-stone-500">
              Current status: {titleCase(relationship.status)}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
