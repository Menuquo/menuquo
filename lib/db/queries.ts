import { cache } from 'react';
import { desc, and, eq, isNull, sql } from 'drizzle-orm';
import { db } from './drizzle';
import { activityLogs, restaurantMembers, restaurants, users, subscriptions, plans } from './schema';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth/session';

export type SubscriptionStatus = 'trialing' | 'active' | 'past_due' | 'canceled' | 'incomplete' | 'incomplete_expired' | 'unpaid';

export const getUser = cache(async () => {
  const sessionCookie = (await cookies()).get('session');
  if (!sessionCookie || !sessionCookie.value) {
    return null;
  }

  const sessionData = await verifyToken(sessionCookie.value);
  if (
    !sessionData ||
    !sessionData.user ||
    typeof sessionData.user.id !== 'number'
  ) {
    return null;
  }

  if (new Date(sessionData.expires) < new Date()) {
    return null;
  }

  const user = await db
    .select()
    .from(users)
    .where(and(eq(users.id, sessionData.user.id), isNull(users.deletedAt)))
    .limit(1);

  if (user.length === 0) {
    return null;
  }

  return user[0];
});

export async function getUserWithRestaurant(userId: number) {
  const result = await db
    .select({
      user: users,
      restaurant: restaurants,
    })
    .from(users)
    .leftJoin(restaurants, eq(users.id, restaurants.ownerId))
    .where(eq(users.id, userId))
    .limit(1);

  return result[0];
}

export async function getUserRestaurant(userId: number) {
  const result = await db
    .select({
      restaurant: restaurants,
      subscription: subscriptions,
    })
    .from(restaurants)
    .leftJoin(subscriptions, eq(restaurants.id, subscriptions.restaurantId))
    .where(eq(restaurants.ownerId, userId))
    .limit(1);

  if (result.length === 0) {
    return null;
  }

  return {
    ...result[0].restaurant,
    subscription: result[0].subscription,
  };
}

export async function getUserRestaurantMembership(userId: number) {
  const result = await db
    .select({
      restaurant: restaurants,
      membership: restaurantMembers,
    })
    .from(restaurantMembers)
    .leftJoin(restaurants, eq(restaurantMembers.restaurantId, restaurants.id))
    .where(eq(restaurantMembers.userId, userId))
    .limit(1);

  return result[0] || null;
}

export async function getRestaurantWithMembers(restaurantId: number) {
  const restaurant = await db
    .select()
    .from(restaurants)
    .where(eq(restaurants.id, restaurantId))
    .limit(1);

  if (restaurant.length === 0) {
    return null;
  }

  const members = await db
    .select({
      member: restaurantMembers,
      user: users,
    })
    .from(restaurantMembers)
    .leftJoin(users, eq(restaurantMembers.userId, users.id))
    .where(eq(restaurantMembers.restaurantId, restaurantId));

  return {
    restaurant: restaurant[0],
    members,
  };
}

export async function getRestaurantByStripeCustomerId(customerId: string) {
  const result = await db
    .select({
      restaurant: restaurants,
      subscription: subscriptions,
    })
    .from(restaurants)
    .leftJoin(subscriptions, eq(restaurants.id, subscriptions.restaurantId))
    .where(eq(subscriptions.stripeCustomerId, customerId))
    .limit(1);

  return result[0] || null;
}

export async function getSubscriptionByRestaurantId(restaurantId: number) {
  const result = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.restaurantId, restaurantId))
    .limit(1);

  return result[0] || null;
}

export async function updateRestaurantSubscription(restaurantId: number, data: {
  stripeCustomerId?: string | null;
  stripeSubscriptionId?: string | null;
  stripePriceId?: string | null;
  status?: SubscriptionStatus;
  currentPeriodStart?: Date | null;
  currentPeriodEnd?: Date | null;
  cancelAtPeriodEnd?: boolean;
  trialStart?: Date | null;
  trialEnd?: Date | null;
  metadata?: Record<string, unknown>;
  updatedAt?: Date;
}) {
  await db
    .update(subscriptions)
    .set(data)
    .where(eq(subscriptions.restaurantId, restaurantId));
}

export async function updateSubscriptionRecord(subscriptionId: number, data: {
  stripeCustomerId?: string | null;
  stripeSubscriptionId?: string | null;
  stripePriceId?: string | null;
  status?: SubscriptionStatus;
  currentPeriodStart?: Date | null;
  currentPeriodEnd?: Date | null;
  cancelAtPeriodEnd?: boolean;
  trialStart?: Date | null;
  trialEnd?: Date | null;
  canceledAt?: Date | null;
  metadata?: Record<string, unknown>;
  updatedAt?: Date;
}) {
  await db
    .update(subscriptions)
    .set(data)
    .where(eq(subscriptions.id, subscriptionId));
}

export async function getActivityLogs() {
  const user = await getUser();
  if (!user) {
    throw new Error('User not authenticated');
  }

  return await db
    .select({
      id: activityLogs.id,
      action: activityLogs.action,
      createdAt: activityLogs.createdAt,
      ipAddress: activityLogs.ipAddress,
      userName: users.name,
    })
    .from(activityLogs)
    .leftJoin(users, eq(activityLogs.userId, users.id))
    .where(eq(activityLogs.userId, user.id))
    .orderBy(desc(activityLogs.createdAt))
    .limit(10);
}

/**
 * Audit logging is a nice-to-have: a failure here must never turn a successful
 * dashboard action into an error page. Failures are written to the server log.
 */
export async function logActivity(
  restaurantId: number | null | undefined,
  userId: number,
  action: string,
  ipAddress?: string,
  metadata?: Record<string, unknown>,
  entityType?: string,
  entityId?: number
) {
  if (!restaurantId) {
    return;
  }
  try {
    await db.insert(activityLogs).values({
      restaurantId,
      userId,
      action,
      ipAddress: ipAddress || '',
      metadata,
      entityType,
      entityId,
    });
  } catch (err) {
    console.error(`[menquo:activity] failed to record ${action}`, err);
  }
}