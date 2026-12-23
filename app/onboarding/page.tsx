import { redirect } from 'next/navigation';
import { OnboardingWizard } from '@/components/menuquo/onboarding-forms';
import {
  getAccessibleRestaurants,
  getPartnerForUser,
  requireUser,
} from '@/lib/auth/access';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Create your restaurant' };

export default async function OnboardingPage() {
  const user = await requireUser();

  if (user.role === 'partner' || user.role === 'partner_staff') {
    redirect('/partner');
  }
  if (user.role === 'platform_admin') {
    redirect('/admin');
  }

  const partner = await getPartnerForUser(user.id);
  if (partner) redirect('/partner');

  const accessible = await getAccessibleRestaurants(user);
  if (accessible.length > 0) redirect('/dashboard');

  return <OnboardingWizard userName={user.name ?? ''} userEmail={user.email} />;
}
