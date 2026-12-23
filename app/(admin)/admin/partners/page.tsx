import { count, desc, eq } from 'drizzle-orm';
import { Building2, Mail, ShieldCheck } from 'lucide-react';
import { db } from '@/lib/db/drizzle';
import { partnerRestaurants, partners, users } from '@/lib/db/schema';
import { PageHeader, EmptyState } from '@/components/menuquo/page-header';
import { StatusPill } from '@/components/menuquo/status-pill';
import { KycStatusSelect } from '@/components/menuquo/admin-controls';
import { requireAdmin } from '@/lib/auth/access';
import { formatDate, formatINR } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Partners · Admin' };

function maskTail(value: string | null, visible = 4) {
  if (!value) return null;
  const trimmed = value.trim();
  if (trimmed.length <= visible) return trimmed;
  return `••••${trimmed.slice(-visible)}`;
}

export default async function AdminPartnersPage() {
  await requireAdmin();

  const [partnerRows, clientCounts] = await Promise.all([
    db
      .select({
        partner: partners,
        userName: users.name,
        userEmail: users.email,
        userRole: users.role,
      })
      .from(partners)
      .leftJoin(users, eq(partners.userId, users.id))
      .orderBy(desc(partners.createdAt), desc(partners.id)),
    db
      .select({
        partnerId: partnerRestaurants.partnerId,
        count: count(),
      })
      .from(partnerRestaurants)
      .groupBy(partnerRestaurants.partnerId),
  ]);

  const countByPartner = new Map(clientCounts.map((row) => [row.partnerId, row.count]));
  const pendingKyc = partnerRows.filter(
    (row) => row.partner.kycStatus !== 'verified'
  ).length;

  return (
    <div>
      <PageHeader
        eyebrow="Partners"
        title="Partner businesses"
        description="Businesses and freelancers who onboard restaurant clients on MENQUO. Update KYC status after reviewing submitted PAN and bank details."
      />

      <div className="mb-5 flex flex-col gap-2 rounded-2xl border border-warm-border bg-white px-4 py-3 text-xs leading-relaxed text-stone-500 shadow-[0_1px_2px_rgb(43_26_18/0.03)] sm:flex-row sm:items-center sm:justify-between">
        <span>
          <span className="font-semibold text-stone-700">{partnerRows.length}</span> partner
          {partnerRows.length === 1 ? '' : 's'} ·{' '}
          <span className="font-semibold text-stone-700">{pendingKyc}</span> awaiting verification
        </span>
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="size-3.5 text-primary" />
          KYC verification does not move money. Payouts require a connected payment provider.
        </span>
      </div>

      {partnerRows.length === 0 ? (
        <EmptyState
          icon={<Building2 className="size-5" />}
          title="No partners yet"
          description="Partner accounts created from sign-up or onboarding will appear here."
        />
      ) : (
        <div className="space-y-4">
          {partnerRows.map(({ partner, userName, userEmail, userRole }) => {
            const clients = countByPartner.get(partner.id) ?? 0;
            const hasBank =
              partner.panNumber && partner.bankAccountNumber && partner.bankIfscCode;
            return (
              <section
                key={partner.id}
                className="rounded-2xl border border-warm-border bg-white p-5 shadow-[0_1px_2px_rgb(43_26_18_/_0.03)] sm:p-6"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 font-display text-base font-extrabold text-primary">
                      {(partner.companyName || 'P').slice(0, 1).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-display text-lg font-bold text-stone-900">
                          {partner.companyName || 'Unnamed partner'}
                        </h2>
                        <StatusPill status={partner.kycStatus} />
                        {!partner.isActive && (
                          <StatusPill status="revoked" label="Inactive" />
                        )}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone-500">
                        <span className="inline-flex items-center gap-1.5">
                          <Mail className="size-3.5" />
                          {userName ? `${userName} · ` : ''}
                          {userEmail || 'No login email'}
                        </span>
                        <span>Joined {formatDate(partner.createdAt)}</span>
                        <span className="capitalize">
                          {(partner.businessType || 'agency').replace(/_/g, ' ')}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col items-start gap-1.5 lg:items-end">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-400">
                      KYC status
                    </span>
                    <KycStatusSelect
                      partnerId={partner.id}
                      companyName={partner.companyName || ''}
                      status={partner.kycStatus}
                    />
                    {partner.kycSubmittedAt && (
                      <span className="text-[11px] text-stone-400">
                        Submitted {formatDate(partner.kycSubmittedAt)}
                      </span>
                    )}
                    {partner.kycVerifiedAt && partner.kycStatus === 'verified' && (
                      <span className="text-[11px] text-stone-400">
                        Verified {formatDate(partner.kycVerifiedAt)}
                      </span>
                    )}
                  </div>
                </div>

                <dl className="mt-5 grid gap-3 border-t border-warm-border/70 pt-4 text-xs sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-400">
                      Client restaurants
                    </dt>
                    <dd className="mt-1 text-sm font-semibold text-stone-900">{clients}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-400">
                      Default MENQUO fee
                    </dt>
                    <dd className="mt-1 text-sm font-semibold text-stone-900">
                      {formatINR(partner.defaultCommissionValue)}
                      <span className="text-xs font-normal text-stone-400"> / month</span>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-400">
                      GSTIN
                    </dt>
                    <dd className="mt-1 font-mono text-xs text-stone-700">
                      {partner.gstNumber || 'Not provided'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-400">
                      Role on account
                    </dt>
                    <dd className="mt-1 text-xs text-stone-700">
                      {userRole ? userRole.replace(/_/g, ' ') : '—'}
                    </dd>
                  </div>
                </dl>

                <div className="mt-4 rounded-xl border border-warm-border bg-[hsl(30_40%_98%)] p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-400">
                    Payout &amp; KYC details submitted
                  </p>
                  {hasBank ? (
                    <dl className="mt-2 grid gap-x-6 gap-y-2 text-xs sm:grid-cols-2 lg:grid-cols-4">
                      <div>
                        <dt className="text-stone-400">PAN</dt>
                        <dd className="font-mono text-stone-700">{partner.panNumber}</dd>
                      </div>
                      <div>
                        <dt className="text-stone-400">Bank</dt>
                        <dd className="text-stone-700">{partner.bankName || 'Not provided'}</dd>
                      </div>
                      <div>
                        <dt className="text-stone-400">Account holder</dt>
                        <dd className="text-stone-700">
                          {partner.bankAccountName || 'Not provided'}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-stone-400">Account number</dt>
                        <dd className="font-mono text-stone-700">
                          {maskTail(partner.bankAccountNumber)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-stone-400">IFSC</dt>
                        <dd className="font-mono text-stone-700">
                          {partner.bankIfscCode}
                        </dd>
                      </div>
                    </dl>
                  ) : (
                    <p className="mt-1.5 text-xs leading-relaxed text-stone-500">
                      No complete PAN and bank details have been submitted yet.
                      {partner.panNumber || partner.bankAccountNumber ? (
                        <>
                          {' '}
                          Partial details on file — PAN{' '}
                          {partner.panNumber ? 'provided' : 'missing'}, account{' '}
                          {partner.bankAccountNumber ? 'provided' : 'missing'}, IFSC{' '}
                          {partner.bankIfscCode ? 'provided' : 'missing'}.
                        </>
                      ) : null}
                    </p>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
