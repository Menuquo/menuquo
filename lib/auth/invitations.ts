import 'server-only';

import { randomBytes } from 'crypto';
import { and, eq, ne } from 'drizzle-orm';
import { db } from '@/lib/db/drizzle';
import {
  activityLogs,
  invitations,
  partnerRestaurants,
  partners,
  restaurantMembers,
  restaurants,
  users,
  type Invitation,
  type User,
} from '@/lib/db/schema';

export function generateInviteToken() {
  return randomBytes(24).toString('hex');
}

export const INVITATION_TTL_DAYS = 14;

export function invitationExpiry(days = INVITATION_TTL_DAYS) {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
}

export async function getInvitationByToken(token: string) {
  const rows = await db
    .select({
      invitation: invitations,
      restaurant: restaurants,
      partner: partners,
      invitedByUser: users,
    })
    .from(invitations)
    .leftJoin(restaurants, eq(invitations.restaurantId, restaurants.id))
    .leftJoin(partners, eq(invitations.partnerId, partners.id))
    .leftJoin(users, eq(invitations.invitedBy, users.id))
    .where(eq(invitations.token, token))
    .limit(1);

  return rows[0] ?? null;
}

export function invitationEmailMatches(invitation: Pick<Invitation, 'email'>, email: string) {
  return invitation.email.trim().toLowerCase() === email.trim().toLowerCase();
}

export function invitationIsUsable(
  invitation: Pick<Invitation, 'status' | 'expiresAt'>,
  now = new Date()
) {
  return invitation.status === 'pending' && invitation.expiresAt.getTime() > now.getTime();
}

/**
 * Accept an invitation as the signed-in user.
 *
 * Ownership claim (partner_to_restaurant):
 *  - restaurant.ownerId becomes the claiming user (full ownership)
 *  - the partner's attribution + billing history stay untouched
 *  - delegated partner access is controlled solely by
 *    partner_restaurants.retains_management_access
 */
export async function acceptInvitationForUser(
  user: User,
  invitation: Invitation
): Promise<{ ok: boolean; error?: string; restaurantId?: number }> {
  if (!invitationIsUsable(invitation)) {
    if (invitation.status === 'pending') {
      await db
        .update(invitations)
        .set({ status: 'expired', updatedAt: new Date() })
        .where(eq(invitations.id, invitation.id));
    }
    return { ok: false, error: 'This invitation has expired or was already used.' };
  }

  if (!invitationEmailMatches(invitation, user.email)) {
    return {
      ok: false,
      error: `This invitation was sent to ${invitation.email}. Sign in with that email to accept it.`,
    };
  }

  if (!invitation.restaurantId) {
    return { ok: false, error: 'This invitation is not linked to a restaurant.' };
  }

  const restaurantRows = await db
    .select()
    .from(restaurants)
    .where(eq(restaurants.id, invitation.restaurantId))
    .limit(1);
  const restaurant = restaurantRows[0];
  if (!restaurant || restaurant.deletedAt) {
    return { ok: false, error: 'The restaurant for this invitation no longer exists.' };
  }

  const now = new Date();

  if (invitation.type === 'partner_to_restaurant') {
    // A claim is only valid while the restaurant has no owner yet.
    if (restaurant.ownerId && restaurant.ownerId !== user.id) {
      return {
        ok: false,
        error: 'This restaurant has already been claimed by its owner.',
      };
    }

    // 1. Transfer ownership to the invited owner and publish the restaurant.
    await db
      .update(restaurants)
      .set({
        ownerId: user.id,
        status: restaurant.status === 'draft' ? 'active' : restaurant.status,
        updatedAt: now,
      })
      .where(eq(restaurants.id, restaurant.id));

    // 2. Owner membership (upsert, in case of retried claims).
    await db
      .insert(restaurantMembers)
      .values({
        restaurantId: restaurant.id,
        userId: user.id,
        role: 'owner',
        invitedBy: invitation.invitedBy,
        joinedAt: now,
      })
      .onConflictDoUpdate({
        target: [restaurantMembers.restaurantId, restaurantMembers.userId],
        set: { role: 'owner', joinedAt: now, updatedAt: now },
      });

    // 3. Mark the partner attribution as claimed. Commercial terms are kept.
    if (invitation.partnerId) {
      await db
        .update(partnerRestaurants)
        .set({
          status: 'claimed',
          claimedAt: now,
          claimedBy: user.id,
          updatedAt: now,
        })
        .where(
          and(
            eq(partnerRestaurants.restaurantId, restaurant.id),
            eq(partnerRestaurants.partnerId, invitation.partnerId)
          )
        );
    }

    // 4. The restaurant's role for this user if it was a staff account.
    if (user.role === 'restaurant_staff') {
      await db.update(users).set({ role: 'restaurant_owner' }).where(eq(users.id, user.id));
    }
  } else {
    // Team invitations: never grant ownership through a staff invite.
    const role = invitation.role === 'manager' ? 'manager' : 'staff';
    await db
      .insert(restaurantMembers)
      .values({
        restaurantId: restaurant.id,
        userId: user.id,
        role,
        invitedBy: invitation.invitedBy,
        joinedAt: now,
      })
      .onConflictDoUpdate({
        target: [restaurantMembers.restaurantId, restaurantMembers.userId],
        set: { role, updatedAt: now },
      });
  }

  // 5. Mark invitation accepted.
  await db
    .update(invitations)
    .set({
      status: 'accepted',
      acceptedAt: now,
      acceptedBy: user.id,
      updatedAt: now,
    })
    .where(eq(invitations.id, invitation.id));

  await db.insert(activityLogs).values({
    restaurantId: restaurant.id,
    userId: user.id,
    action:
      invitation.type === 'partner_to_restaurant'
        ? 'CLAIM_RESTAURANT'
        : 'ACCEPT_INVITATION',
    entityType: 'invitation',
    entityId: invitation.id,
  });

  // Any other pending invites for the same restaurant + email are now moot.
  await db
    .update(invitations)
    .set({ status: 'expired', updatedAt: now })
    .where(
      and(
        eq(invitations.restaurantId, restaurant.id),
        eq(invitations.email, invitation.email),
        eq(invitations.status, 'pending'),
        ne(invitations.id, invitation.id)
      )
    );

  return { ok: true, restaurantId: restaurant.id };
}
