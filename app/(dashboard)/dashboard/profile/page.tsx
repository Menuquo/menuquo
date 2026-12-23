import Link from 'next/link';
import { ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/menuquo/page-header';
import {
  RestaurantProfileForm,
  type RestaurantProfileValues,
} from '@/components/menuquo/restaurant-profile-form';
import { requireWorkspace } from '@/lib/auth/access';
import { getBaseUrl } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Restaurant profile' };

export default async function RestaurantProfilePage() {
  // Editing the profile needs manager-level access; staff are redirected.
  const workspace = await requireWorkspace('edit');
  const { restaurant } = workspace;

  const values: RestaurantProfileValues = {
    id: restaurant.id,
    name: restaurant.name,
    slug: restaurant.slug,
    description: restaurant.description,
    phone: restaurant.phone,
    email: restaurant.email,
    website: restaurant.website,
    address: restaurant.address,
    city: restaurant.city,
    state: restaurant.state,
    postalCode: restaurant.postalCode,
    logoUrl: restaurant.logoUrl,
    coverImageUrl: restaurant.coverImageUrl,
  };

  return (
    <div>
      <PageHeader
        eyebrow="Restaurant profile"
        title="How guests see you"
        description="Update your restaurant’s name, menu link, photos and contact details. These power your public menu page."
        actions={
          restaurant.status === 'active' ? (
            <Button asChild variant="outline" className="rounded-full bg-white">
              <Link href={`/r/${restaurant.slug}`} target="_blank" rel="noreferrer">
                <ExternalLink className="size-4" />
                View public page
              </Link>
            </Button>
          ) : (
            <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800">
              Public page hidden until activated
            </span>
          )
        }
      />
      <RestaurantProfileForm restaurant={values} baseUrl={getBaseUrl()} />
    </div>
  );
}
