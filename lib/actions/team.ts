'use server';

import { z } from 'zod';
import { and, eq, isNull } from 'drizzle-orm';
import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db/drizzle';
import {
  invitations,
  partnerRestaurants,
  partners,
  restaurantMembers,
  users,
} from '@/lib/db/schema';
import { getUser, logActivity } from '@/lib/db/queries';
import { ACTIVE_RESTAURANT_COOKIE, getActionWorkspace } from '@/lib/auth/access';
import {
  acceptInvitationForUser,
  generateInviteToken,
  getInvitationByToken,
} from '@/lib/auth/invitations';
import { inviteUrl } from '@/lib/utils';
import { STAFF_INVITE_TTL_DAYS } from '@/lib/constants';
import { actionError, actionOk, type ActionResult } from './types';

const inviteSchema = z.object({
  email: z.string().trim().email('Enter a valid email address').max(255),
  role: z.enum(['manager', 'staff']),
});

/** Owner invites a manager or staff member to help run the restaurant. */
export async function inviteTeamMember(formData: FormData): Promise<ActionResult> {
  const ctx = await getActionWorkspace('owner');
  if (!ctx.ok) return actionError(ctx.error);

  const parsed = inviteSchema.safeParse({
    email: formData.get('email'),
    role: formData.get('role') === 'manager' ? 'manager' : 'staff',
  });
  if (!parsed.success) return actionError(parsed.error.errors[0].message);

  const email = parsed.data.email.toLowerCase();
  if (email === ctx.user.email.toLowerCase()) {
    return actionError('You are already the owner of this restaurant.');
  }

  // Existing member?
  const existingMember = await db
    .select({ id: restaurantMembers.id })
    .from(restaurantMembers)
    .innerJoin(users, eq(restaurantMembers.userId, users.id))
    .where(
      and(
        eq(restaurantMembers.restaurantId, ctx.restaurant.id),
        eq(users.email, email)
      )
    )
    .limit(1);
  if (existingMember.length > 0) {
    return actionError('That person is already a member of this restaurant.');
  }

  // Duplicate pending invite?
  const existingInvite = await db
    .select({ id: invitations.id })
    .from(invitations)
    .where(
      and(
        eq(invitations.restaurantId, ctx.restaurant.id),
        eq(invitations.email, email),
        eq(invitations.status, 'pending')
      )
    )
    .limit(1);
  if (existingInvite.length > 0) {
    return actionError('A pending invitation already exists for this email.');
  }

  const token = generateInviteToken();
  await db.insert(invitations).values({
    type: 'owner_to_staff',
    email,
    restaurantId: ctx.restaurant.id,
    invitedBy: ctx.user.id,
    role: parsed.data.role,
    status: 'pending',
    token,
    expiresAt: new Date(Date.now() + STAFF_INVITE_TTL_DAYS * 24 * 60 * 60 * 1000),
  });

  await logActivity(ctx.restaurant.id, ctx.user.id, 'INVITE_TEAM_MEMBER', undefined, {
    email,
    role: parsed.data.role,
  });
  revalidatePath('/dashboard/team');

  return actionOk('Invitation created. Share the link with your teammate.', {
    url: inviteUrl(token),
    token,
  });
}

export async function revokeInvitation(formData: FormData): Promise<ActionResult> {
  const ctx = await getActionWorkspace('owner');
  if (!ctx.ok) return actionError(ctx.error);

  const id = Number(formData.get('id'));
  if (!Number.isInteger(id) || id <= 0) return actionError('Invalid invitation.');

  const revoked = await db
    .update(invitations)
    .set({ status: 'expired', updatedAt: new Date() })
    .where(
      and(
        eq(invitations.id, id),
        eq(invitations.restaurantId, ctx.restaurant.id),
        eq(invitations.status, 'pending')
      )
    )
    .returning({ email: invitations.email });

  if (revoked.length === 0) return actionError('Invitation not found or already used.');

  await logActivity(ctx.restaurant.id, ctx.user.id, 'REVOKE_INVITATION', undefined, {
    invitationId: id,
    email: revoked[0].email,
  });
  revalidatePath('/dashboard/team');
  return actionOk('Invitation revoked.');
}

export async function removeTeamMember(formData: FormData): Promise<ActionResult> {
  const ctx = await getActionWorkspace('owner');
  if (!ctx.ok) return actionError(ctx.error);

  const memberId = Number(formData.get('id'));
  if (!Number.isInteger(memberId) || memberId <= 0) return actionError('Invalid member.');

  const rows = await db
    .select({
      member: restaurantMembers,
      user: users,
    })
    .from(restaurantMembers)
    .leftJoin(users, eq(restaurantMembers.userId, users.id))
    .where(
      and(
        eq(restaurantMembers.id, memberId),
        eq(restaurantMembers.restaurantId, ctx.restaurant.id)
      )
    )
    .limit(1);

  const row = rows[0];
  if (!row) return actionError('Member not found.');
  if (row.member.role === 'owner' || row.member.userId === ctx.restaurant.ownerId) {
    return actionError('The restaurant owner cannot be removed from the team.');
  }

  await db
    .delete(restaurantMembers)
    .where(
      and(
        eq(restaurantMembers.id, memberId),
        eq(restaurantMembers.restaurantId, ctx.restaurant.id)
      )
    );

  await logActivity(ctx.restaurant.id, ctx.user.id, 'REMOVE_TEAM_MEMBER', undefined, {
    removedUserId: row.member.userId,
    role: row.member.role,
  });
  revalidatePath('/dashboard/team');
  return actionOk(`${row.user?.name || row.user?.email || 'Member'} was removed from the team.`);
}

/**
 * Owner toggles whether the attributed partner keeps delegated management
 * access. Attribution, subscription and billing history are never touched.
 */
export async function setPartnerAccess(formData: FormData): Promise<ActionResult> {
  const ctx = await getActionWorkspace('owner');
  if (!ctx.ok) return actionError(ctx.error);

  const retains = formData.get('retains') === 'true';

  const rows = await db
    .select({ relationship: partnerRestaurants, partner: partners })
    .from(partnerRestaurants)
    .innerJoin(partners, eq(partnerRestaurants.partnerId, partners.id))
    .where(eq(partnerRestaurants.restaurantId, ctx.restaurant.id))
    .limit(1);

  const row = rows[0];
  if (!row) return actionError('No partner is linked to this restaurant.');

  await db
    .update(partnerRestaurants)
    .set({ retainsManagementAccess: retains, updatedAt: new Date() })
    .where(eq(partnerRestaurants.id, row.relationship.id));

  await logActivity(
    ctx.restaurant.id,
    ctx.user.id,
    retains ? 'GRANT_PARTNER_ACCESS' : 'REVOKE_PARTNER_ACCESS',
    undefined,
    { partnerId: row.partner.id }
  );
  revalidatePath('/dashboard/team');
  revalidatePath('/dashboard', 'layout');

  return actionOk(
    retains
      ? `${row.partner.companyName || 'Your partner'} can manage this restaurant again.`
      : `${row.partner.companyName || 'Your partner'} no longer has management access. Billing and attribution are unchanged.`
  );
}

/** Accept an invitation as the signed-in user (used by /invite/[token]). */
export async function acceptInvitation(formData: FormData): Promise<ActionResult> {
  const user = await getUser();
  if (!user) return actionError('Sign in or create an account to accept this invitation.');

  const token = String(formData.get('token') || '').trim();
  if (!token) return actionError('Invitation token is missing.');

  const row = await getInvitationByToken(token);
  if (!row) return actionError('This invitation link is invalid.');

  const result = await acceptInvitationForUser(user, row.invitation);
  if (!result.ok) return actionError(result.error || 'Could not accept this invitation.');

  if (result.restaurantId) {
    (await cookies()).set(ACTIVE_RESTAURANT_COOKIE, String(result.restaurantId), {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });
  }

  revalidatePath('/', 'layout');

  const message =
    row.invitation.type === 'partner_to_restaurant'
      ? 'You now own this restaurant. Welcome to MENQUO!'
      : 'Invitation accepted. Welcome to the team!';

  return actionOk(message, {
    restaurantId: result.restaurantId,
    type: row.invitation.type,
    slug: row.restaurant?.slug,
  });
}

// Keep imports referenced for future partner-staff permission expansion.
void isNull;
