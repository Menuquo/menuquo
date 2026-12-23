import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { and, asc, eq, isNull } from 'drizzle-orm';
import { Clock, UtensilsCrossed } from 'lucide-react';
import { db } from '@/lib/db/drizzle';
import { menuCategories, menuItems, restaurants } from '@/lib/db/schema';
import { Logo } from '@/components/menuquo/logo';
import {
  PublicMenu,
  type PublicMenuCategory,
} from '@/components/menuquo/public-menu';
import { titleCase } from '@/lib/utils';

export const dynamic = 'force-dynamic';

async function getRestaurant(slug: string) {
  const rows = await db
    .select()
    .from(restaurants)
    .where(and(eq(restaurants.slug, slug), isNull(restaurants.deletedAt)))
    .limit(1);
  return rows[0] ?? null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const restaurant = await getRestaurant(slug);
  if (!restaurant) return { title: 'Menu not found' };
  return {
    title: `${restaurant.name} · Menu`,
    description:
      restaurant.description ||
      `Browse the live digital menu for ${restaurant.name}.`,
  };
}

function UnavailableState({
  restaurantName,
  status,
}: {
  restaurantName: string;
  status: string;
}) {
  const isDraft = status === 'draft';
  return (
    <div className="flex min-h-[100dvh] flex-col bg-[hsl(32_45%_98%)]">
      <div className="mx-auto flex w-full max-w-3xl items-center justify-between px-4 py-5 sm:px-6">
        <Logo />
      </div>
      <main className="flex flex-1 items-center justify-center px-4 pb-20">
        <div className="w-full max-w-md rounded-3xl border border-warm-border bg-white p-8 text-center shadow-[0_18px_45px_-28px_rgb(43_26_18_/_0.4)]">
          <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            {isDraft ? <Clock className="size-6" /> : <UtensilsCrossed className="size-6" />}
          </span>
          <h1 className="mt-5 font-display text-2xl font-extrabold tracking-tight text-stone-900">
            {isDraft
              ? `${restaurantName} is getting its menu ready`
              : 'This menu isn’t available right now'}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-stone-500">
            {isDraft
              ? 'The restaurant is still setting things up. Please check back soon — your next scan will show the live menu.'
              : `This restaurant’s menu is currently marked as “${titleCase(status)}”. Please ask the restaurant staff for help.`}
          </p>
          <p className="mt-6 text-xs text-stone-400">
            Are you the restaurant owner?{' '}
            <Link href="/sign-in" className="font-semibold text-primary hover:underline">
              Sign in to your dashboard
            </Link>
          </p>
        </div>
      </main>
      <footer className="pb-6 text-center text-[11px] font-semibold uppercase tracking-[0.18em] text-stone-400">
        Powered by MENQUO
      </footer>
    </div>
  );
}

export default async function PublicRestaurantMenuPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ table?: string | string[] }>;
}) {
  const { slug } = await params;
  const { table: rawTable } = await searchParams;

  const restaurant = await getRestaurant(slug);
  if (!restaurant) notFound();

  if (restaurant.status !== 'active') {
    return <UnavailableState restaurantName={restaurant.name} status={restaurant.status} />;
  }

  const table =
    typeof rawTable === 'string' && rawTable.trim()
      ? rawTable.trim().slice(0, 20)
      : null;

  const [categories, items] = await Promise.all([
    db
      .select()
      .from(menuCategories)
      .where(
        and(
          eq(menuCategories.restaurantId, restaurant.id),
          eq(menuCategories.isActive, true),
          isNull(menuCategories.deletedAt)
        )
      )
      .orderBy(asc(menuCategories.displayOrder), asc(menuCategories.id)),
    db
      .select()
      .from(menuItems)
      .where(
        and(
          eq(menuItems.restaurantId, restaurant.id),
          isNull(menuItems.deletedAt)
        )
      )
      .orderBy(asc(menuItems.displayOrder), asc(menuItems.id)),
  ]);

  const categoryIds = new Set(categories.map((category) => category.id));
  const publicCategories: PublicMenuCategory[] = categories.map((category) => ({
    id: category.id,
    name: category.name,
    description: category.description,
    items: items
      .filter((item) => item.categoryId === category.id && categoryIds.has(item.categoryId))
      .map((item) => ({
        id: item.id,
        name: item.name,
        description: item.description,
        price: item.price,
        imageUrl: item.imageUrl,
        isAvailable: item.isAvailable,
        isVegetarian: item.isVegetarian,
        isVegan: item.isVegan,
        isGlutenFree: item.isGlutenFree,
        spiceLevel: item.spiceLevel,
        calories: item.calories,
        allergens: item.allergens ?? [],
      })),
  }));

  return (
    <PublicMenu
      restaurant={{
        name: restaurant.name,
        slug: restaurant.slug,
        description: restaurant.description,
        logoUrl: restaurant.logoUrl,
        coverImageUrl: restaurant.coverImageUrl,
        address: restaurant.address,
        city: restaurant.city,
        state: restaurant.state,
        postalCode: restaurant.postalCode,
        phone: restaurant.phone,
        email: restaurant.email,
        website: restaurant.website,
      }}
      categories={publicCategories}
      table={table}
    />
  );
}
