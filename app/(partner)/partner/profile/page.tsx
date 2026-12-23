import { Building2 } from 'lucide-react';
import { PageHeader } from '@/components/menuquo/page-header';
import { StatusPill } from '@/components/menuquo/status-pill';
import { PartnerProfileForm } from '@/components/menuquo/partner-forms';
import { requirePartner } from '@/lib/auth/access';
import { formatDate, formatINR } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Business & KYC' };

export default async function PartnerProfilePage() {
  const { partner } = await requirePartner();

  return (
    <div>
      <PageHeader
        eyebrow="Business & KYC"
        title="Partner profile"
        description="How your business appears on MENQUO and the details we’ll use to verify you for payouts."
      />

      {/* KYC status */}
      <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-warm-border bg-white p-5 shadow-[0_1px_2px_rgb(43_26_18_/_0.03)] sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Building2 className="size-5" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-base font-bold text-stone-900">
                KYC &amp; payout verification
              </h2>
              <StatusPill status={partner.kycStatus} />
            </div>
            <p className="mt-1 max-w-xl text-xs leading-relaxed text-stone-500">
              {partner.kycStatus === 'verified'
                ? `Verified${partner.kycVerifiedAt ? ` on ${formatDate(partner.kycVerifiedAt)}` : ''}. Payouts will be enabled once a payment provider is connected.`
                : partner.kycStatus === 'submitted'
                  ? 'Your details are submitted and waiting for a MENQUO admin to review.'
                  : partner.kycStatus === 'rejected'
                    ? 'Your KYC was not approved. Update your PAN and bank details to resubmit.'
                    : 'Add your PAN and bank details to submit for verification.'}{' '}
              No payouts are processed yet.
            </p>
          </div>
        </div>
        <dl className="grid shrink-0 grid-cols-2 gap-4 text-sm sm:gap-8">
          <div>
            <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-400">
              Partner since
            </dt>
            <dd className="mt-0.5 font-medium text-stone-800">{formatDate(partner.createdAt)}</dd>
          </div>
          <div>
            <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-400">
              Paid out
            </dt>
            <dd className="mt-0.5 font-medium text-stone-800">
              {formatINR(0)} <span className="text-xs font-normal text-stone-400">paid out</span>
            </dd>
          </div>
        </dl>
      </div>

      <PartnerProfileForm
        initial={{
          companyName: partner.companyName ?? '',
          businessType: partner.businessType ?? 'agency',
          gstNumber: partner.gstNumber ?? '',
          panNumber: partner.panNumber ?? '',
          bankAccountName: partner.bankAccountName ?? '',
          bankAccountNumber: partner.bankAccountNumber ?? '',
          bankIfscCode: partner.bankIfscCode ?? '',
          bankName: partner.bankName ?? '',
        }}
      />
    </div>
  );
}
