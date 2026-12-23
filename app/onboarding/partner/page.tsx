import { redirect } from 'next/navigation';
import { PartnerOnboardingForm } from '@/components/menuquo/onboarding-forms';
import { getPartnerForUser, requireUser } from '@/lib/auth/access';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Partner setup' };

export default async function PartnerOnboardingPage() {
  const user = await requireUser();

  if (user.role === 'platform_admin') redirect('/admin');
  if (user.role !== 'partner' && user.role !== 'partner_staff') {
    redirect('/dashboard');
  }

  const partner = await getPartnerForUser(user.id);
  if (partner) redirect('/partner');

  return (
    <PartnerOnboardingForm
      defaultCompanyName={user.name || ''}
      userEmail={user.email}
    />
  );
}
