'use server';

import { z } from 'zod';
import { and, eq, ne } from 'drizzle-orm';
import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db/drizzle';
import {
  billingEvents,
  plans,
  restaurantMembers,
  restaurants,
  subscriptions,
} from '@/lib/db/schema';
import { getUser, logActivity } from '@/lib/db/queries';
import {
  ACTIVE_RESTAURANT_COOKIE,
  getAccessibleRestaurants,
  getActionWorkspace,
} from '@/lib/auth/access';
import { isReservedSlug, slugify } from '@/lib/auth/roles';
import { actionError, actionOk, type ActionResult } from './types';
import { TRIAL_DAYS } from '@/lib/constants';

const createRestaurantSchema = z.object({
  name: z.string().trim().min(2, 'Restaurant name must be at least 2 characters').max(150),
  slug: z.string().trim().optional(),
  description: z.string().trim().max(2000).optional(),
  phone: z.string().trim().max(30).optional(),
  city: z.string().trim().max(100).optional(),
  address: z.string().trim().max(500).optional(),
});

async function slugAvailable(slug: string, excludeId?: number) {
  const rows = await db
    .select({ id: restaurants.id })
    .from(restaurants)
    .where(
      excludeId
        ? and(eq(restaurants.slug, slug), ne(restaurants.id, excludeId))
        : eq(restaurants.slug, slug)
    )
    .limit(1);
  return rows.length === 0;
}

/** Create the user's own restaurant during self-serve onboarding. */
export async function createRestaurant(formData: FormData): Promise<ActionResult> {
  const user = await getUser();
  if (!user) return actionError('Please sign in to continue.');

  if (user.role === 'partner' || user.role === 'partner_staff') {
    return actionError('Partner accounts create restaurants from the partner dashboard.');
  }

  const existing = await getAccessibleRestaurants(user);
  const owned = existing.find((r) => r.restaurant.ownerId === user.id);
  if (owned) {
    return actionError('You already have a restaurant. Opening your dashboard…');
  }

  const parsed = createRestaurantSchema.safeParse({
    name: formData.get('name'),
    slug: formData.get('slug') || undefined,
    description: formData.get('description') || undefined,
    phone: formData.get('phone') || undefined,
    city: formData.get('city') || undefined,
    address: formData.get('address') || undefined,
  });

  if (!parsed.success) {
    return actionError(parsed.error.errors[0].message);
  }
  const data = parsed.data;

  let slug = slugify(data.slug || data.name);
  if (slug.length < 2) {
    slug = `${slug || 'restaurant'}-${user.id}`;
  }
  if (isReservedSlug(slug)) {
    slug = `${slug}-menu`;
  }
  if (slug.length > 80) slug = slug.slice(0, 80).replace(/-+$/g, '');

  if (!(await slugAvailable(slug))) {
    return actionError('That menu link is already taken. Try a different slug.');
  }

  const now = new Date();
  const trialEnd = new Date(now.getTime() + TRIAL_DAYS * 24 * 60 * 60 * 1000);

  const [restaurant] = await db
    .insert(restaurants)
    .values({
      slug,
      name: data.name,
      description: data.description || null,
      phone: data.phone || null,
      city: data.city || null,
      address: data.address || null,
      ownerId: user.id,
      status: 'active',
      currency: 'INR',
      timezone: 'Asia/Kolkata',
    })
    .returning();

  if (!restaurant) return actionError('Could not create the restaurant. Please try again.');

  await db.insert(restaurantMembers).values({
    restaurantId: restaurant.id,
    userId: user.id,
    role: 'owner',
    joinedAt: now,
  });

  const planRows = await db
    .select()
    .from(plans)
    .where(and(eq(plans.key, 'basic'), eq(plans.isActive, true)))
    .limit(1);
  const basicPlan = planRows[0];

  if (basicPlan) {
    const [subscription] = await db
      .insert(subscriptions)
      .values({
        restaurantId: restaurant.id,
        planId: basicPlan.id,
        status: 'trialing',
        trialStart: now,
        trialEnd,
        currentPeriodStart: now,
        currentPeriodEnd: trialEnd,
        metadata: { source: 'self_serve_onboarding' },
      })
      .returning();

    if (subscription) {
      await db.insert(billingEvents).values({
        subscriptionId: subscription.id,
        restaurantId: restaurant.id,
        type: 'subscription_created',
        amount: '0.00',
        menquoFee: '0.00',
        partnerShare: '0.00',
        status: 'trial',
        description: `${TRIAL_DAYS}-day free trial started on ${basicPlan.name}. No payment collected.`,
      });
    }
  }

  await logActivity(restaurant.id, user.id, 'CREATE_RESTAURANT');

  (await cookies()).set(ACTIVE_RESTAURANT_COOKIE, String(restaurant.id), {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  });

  revalidatePath('/', 'layout');
  return actionOk('Restaurant created.', { restaurantId: restaurant.id, slug });
}

const updateProfileSchema = z.object({
  name: z.string().trim().min(2, 'Restaurant name must be at least 2 characters').max(150),
  slug: z.string().trim().min(2, 'Menu link is required').max(80),
  description: z.string().trim().max(2000).optional(),
  phone: z.string().trim().max(30).optional(),
  email: z
    .union([z.string().trim().email('Enter a valid email'), z.literal('')])
    .optional(),
  website: z
    .union([
      z.string().trim().url('Enter a valid URL (include https://)'),
      z.literal(''),
    ])
    .optional(),
  address: z.string().trim().max(500).optional(),
  city: z.string().trim().max(100).optional(),
  state: z.string().trim().max(100).optional(),
  postalCode: z.string().trim().max(20).optional(),
  logoUrl: z
    .union([z.string().trim().url('Logo must be a valid URL'), z.literal('')])
    .optional(),
  coverImageUrl: z
    .union([
      z.string().trim().url('Cover image must be a valid URL'),
      z.literal(''),
    ])
    .optional(),
});

export async function updateRestaurantProfile(formData: FormData): Promise<ActionResult> {
  const ctx = await getActionWorkspace('edit');
  if (!ctx.ok) return actionError(ctx.error);

  const parsed = updateProfileSchema.safeParse({
    name: formData.get('name'),
    slug: formData.get('slug'),
    description: formData.get('description') || undefined,
    phone: formData.get('phone') || undefined,
    email: formData.get('email') ?? '',
    website: formData.get('website') ?? '',
    address: formData.get('address') || undefined,
    city: formData.get('city') || undefined,
    state: formData.get('state') || undefined,
    postalCode: formData.get('postalCode') || undefined,
    logoUrl: formData.get('logoUrl') ?? '',
    coverImageUrl: formData.get('coverImageUrl') ?? '',
  });

  if (!parsed.success) return actionError(parsed.error.errors[0].message);
  const data = parsed.data;

  let slug = slugify(data.slug);
  if (slug.length < 2) return actionError('Menu link must be at least 2 characters.');
  if (isReservedSlug(slug)) return actionError('That menu link is reserved. Please choose another.');
  if (slug.length > 80) slug = slug.slice(0, 80).replace(/-+$/g, '');

  if (!(await slugAvailable(slug, ctx.restaurant.id))) {
    return actionError('That menu link is already taken. Try a different slug.');
  }

  const oldSlug = ctx.restaurant.slug;

  await db
    .update(restaurants)
    .set({
      name: data.name,
      slug,
      description: data.description || null,
      phone: data.phone || null,
      email: data.email || null,
      website: data.website || null,
      address: data.address || null,
      city: data.city || null,
      state: data.state || null,
      postalCode: data.postalCode || null,
      logoUrl: data.logoUrl || null,
      coverImageUrl: data.coverImageUrl || null,
      updatedAt: new Date(),
    })
    .where(eq(restaurants.id, ctx.restaurant.id));

  if (oldSlug !== slug) {
    await logActivity(ctx.restaurant.id, ctx.user.id, 'UPDATE_RESTAURANT_SLUG', undefined, {
      from: oldSlug,
      to: slug,
    });
  }
  await logActivity(ctx.restaurant.id, ctx.user.id, 'UPDATE_RESTAURANT');

  revalidatePath('/', 'layout');
  return actionOk('Restaurant profile saved.', { slug });
}

/** Switch the active restaurant workspace (validates access). */
export async function setActiveRestaurant(restaurantId: number): Promise<ActionResult> {
  const user = await getUser();
  if (!user) return actionError('Please sign in.');

  const accessible = await getAccessibleRestaurants(user);
  const match = accessible.find((r) => r.restaurant.id === restaurantId);
  if (!match) return actionError('You do not have access to that restaurant.');

  (await cookies()).set(ACTIVE_RESTAURANT_COOKIE, String(restaurantId), {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  });

  return actionOk(undefined, { restaurantId });
}
