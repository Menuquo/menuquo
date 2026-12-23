import { AppShell } from '@/components/menuquo/app-shell';
import { requirePartner } from '@/lib/auth/access';
import { titleCase } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function PartnerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, partner } = await requirePartner();

  return (
    <AppShell
      workspace="partner"
      user={{ name: user.name, email: user.email }}
      title={partner.companyName || 'Partner workspace'}
      subtitle={`Partner · KYC ${titleCase(partner.kycStatus)}`}
    >
      {children}
    </AppShell>
  );
}
