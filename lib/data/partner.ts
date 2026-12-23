import 'server-only';

import { and, desc, eq } from 'drizzle-orm';
import { db } from '@/lib/db/drizzle';
import {
  billingEvents,
  invitations,
  partnerRestaurants,
  plans,
  restaurants,
  subscriptions,
  type BillingEvent,
  type Invitation,
  type PartnerRestaurant,
  type Plan,
  type Restaurant,
  type Subscription,
} from '@/lib/db/schema';

export type PartnerClientRow = {
  relationship: PartnerRestaurant;
  restaurant: Restaurant;
  subscription: Subscription | null;
  plan: Plan | null;
};

export async function getPartnerClients(
  partnerId: number
): Promise<PartnerClientRow[]> {
  return db
    .select({
      relationship: partnerRestaurants,
      restaurant: restaurants,
      subscription: subscriptions,
      plan: plans,
    })
    .from(partnerRestaurants)
    .innerJoin(restaurants, eq(partnerRestaurants.restaurantId, restaurants.id))
    .leftJoin(subscriptions, eq(subscriptions.restaurantId, restaurants.id))
    .leftJoin(plans, eq(subscriptions.planId, plans.id))
    .where(eq(partnerRestaurants.partnerId, partnerId))
    .orderBy(desc(partnerRestaurants.createdAt), desc(partnerRestaurants.id));
}

export async function getPartnerClient(
  partnerId: number,
  relationshipId: number
): Promise<PartnerClientRow | null> {
  const rows = await db
    .select({
      relationship: partnerRestaurants,
      restaurant: restaurants,
      subscription: subscriptions,
      plan: plans,
    })
    .from(partnerRestaurants)
    .innerJoin(restaurants, eq(partnerRestaurants.restaurantId, restaurants.id))
    .leftJoin(subscriptions, eq(subscriptions.restaurantId, restaurants.id))
    .leftJoin(plans, eq(subscriptions.planId, plans.id))
    .where(
      and(
        eq(partnerRestaurants.id, relationshipId),
        eq(partnerRestaurants.partnerId, partnerId)
      )
    )
    .limit(1);

  return rows[0] ?? null;
}

export type PartnerBillingEventRow = {
  event: BillingEvent;
  restaurantName: string;
};

export async function getPartnerBillingEvents(
  partnerId: number,
  limit = 100
): Promise<PartnerBillingEventRow[]> {
  return db
    .select({
      event: billingEvents,
      restaurantName: restaurants.name,
    })
    .from(billingEvents)
    .innerJoin(restaurants, eq(billingEvents.restaurantId, restaurants.id))
    .where(eq(billingEvents.partnerId, partnerId))
    .orderBy(desc(billingEvents.createdAt), desc(billingEvents.id))
    .limit(limit);
}

export async function getPendingPartnerInvite(
  restaurantId: number,
  partnerId: number
): Promise<Invitation | null> {
  const rows = await db
    .select()
    .from(invitations)
    .where(
      and(
        eq(invitations.restaurantId, restaurantId),
        eq(invitations.partnerId, partnerId),
        eq(invitations.type, 'partner_to_restaurant'),
        eq(invitations.status, 'pending')
      )
    )
    .orderBy(desc(invitations.createdAt))
    .limit(1);
  return rows[0] ?? null;
}
