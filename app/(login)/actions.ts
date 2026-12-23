'use server';

import { z } from 'zod';
import { and, eq, isNull } from 'drizzle-orm';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { db } from '@/lib/db/drizzle';
import {
  activityLogs,
  partners,
  restaurants,
  users,
  type NewPartner,
  type NewUser,
} from '@/lib/db/schema';
import { comparePasswords, hashPassword, setSession, clearSession } from '@/lib/auth/session';
import { getUser, getUserWithRestaurant, logActivity } from '@/lib/db/queries';
import { validatedAction, validatedActionWithUser } from '@/lib/auth/middleware';
import {
  acceptInvitationForUser,
  getInvitationByToken,
  invitationEmailMatches,
  invitationIsUsable,
} from '@/lib/auth/invitations';
import { getAccessibleRestaurants, homePathForRole, ACTIVE_RESTAURANT_COOKIE } from '@/lib/auth/access';

function safeNext(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  if (!value.startsWith('/') || value.startsWith('//')) return null;
  return value;
}

const signInSchema = z.object({
  email: z.string().email('Enter a valid email address').max(255),
  password: z.string().min(8, 'Password must be at least 8 characters').max(100),
  next: z.string().optional(),
});

export const signIn = validatedAction(signInSchema, async (data) => {
  const email = data.email.trim().toLowerCase();
  const { password } = data;

  const found = await db
    .select()
    .from(users)
    .where(and(eq(users.email, email), isNull(users.deletedAt)))
    .limit(1);
  const user = found[0];

  if (!user || !user.passwordHash) {
    return { error: 'Invalid email or password. Please try again.', email };
  }

  const valid = await comparePasswords(password, user.passwordHash);
  if (!valid) {
    return { error: 'Invalid email or password. Please try again.', email };
  }

  await db
    .update(users)
    .set({ lastSignInAt: new Date(), updatedAt: new Date() })
    .where(eq(users.id, user.id));

  await setSession(user);

  const restaurantsForUser = await getAccessibleRestaurants(user);
  if (restaurantsForUser.length > 0) {
    await logActivity(restaurantsForUser[0].restaurant.id, user.id, 'SIGN_IN');
  }

  const next = safeNext(data.next);
  if (next && !next.startsWith('/sign-in') && !next.startsWith('/sign-up')) {
    redirect(next);
  }

  redirect(homePathForRole(user.role));
});

const signUpSchema = z.object({
  name: z.string().min(2, 'Please enter your full name').max(100),
  email: z.string().email('Enter a valid email address').max(255),
  password: z.string().min(8, 'Password must be at least 8 characters').max(100),
  accountType: z.enum(['restaurant', 'partner']).optional(),
  inviteToken: z.string().optional(),
  next: z.string().optional(),
});

export const signUp = validatedAction(signUpSchema, async (data, formData) => {
  const email = data.email.trim().toLowerCase();
  const name = data.name.trim();
  const inviteToken = (data.inviteToken || formData.get('inviteToken') || '').toString().trim();
  const accountType = data.accountType === 'partner' ? 'partner' : 'restaurant';

  const existing = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (existing.length > 0) {
    return {
      error: 'An account with this email already exists. Sign in instead.',
      email,
      name,
      accountType,
    };
  }

  const passwordHash = await hashPassword(data.password);

  // ---- Invitation sign-up: create account and accept the invite in one go ----
  if (inviteToken) {
    const row = await getInvitationByToken(inviteToken);
    if (!row) {
      return { error: 'This invitation link is invalid.', email, name, accountType };
    }
    if (!invitationIsUsable(row.invitation)) {
      return {
        error: 'This invitation has expired or has already been used.',
        email,
        name,
        accountType,
      };
    }
    if (!invitationEmailMatches(row.invitation, email)) {
      return {
        error: `This invitation was sent to ${row.invitation.email}. Use that email address to accept it.`,
        email,
        name,
        accountType,
      };
    }

    const isOwnershipClaim = row.invitation.type === 'partner_to_restaurant';
    const newUser: NewUser = {
      email,
      name,
      passwordHash,
      role: isOwnershipClaim ? 'restaurant_owner' : 'restaurant_staff',
      emailVerified: true,
      emailVerifiedAt: new Date(),
      lastSignInAt: new Date(),
    };

    const [created] = await db.insert(users).values(newUser).returning();
    if (!created) {
      return { error: 'Could not create your account. Please try again.', email, name, accountType };
    }

    const accepted = await acceptInvitationForUser(created, row.invitation);
    if (!accepted.ok) {
      // Roll back the half-created account so the invite stays clean.
      await db.delete(users).where(eq(users.id, created.id));
      return { error: accepted.error || 'Could not accept the invitation.', email, name, accountType };
    }

    await setSession(created);
    if (accepted.restaurantId) {
      (await cookies()).set(ACTIVE_RESTAURANT_COOKIE, String(accepted.restaurantId), {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 30,
      });
    }
    redirect('/dashboard');
  }

  // ---- Partner sign-up ----
  if (accountType === 'partner') {
    const newUser: NewUser = {
      email,
      name,
      passwordHash,
      role: 'partner',
      emailVerified: true,
      emailVerifiedAt: new Date(),
      lastSignInAt: new Date(),
    };
    const [created] = await db.insert(users).values(newUser).returning();
    if (!created) {
      return { error: 'Could not create your account. Please try again.', email, name, accountType };
    }

    const partnerRow: NewPartner = {
      userId: created.id,
      companyName: name,
      businessType: 'agency',
      kycStatus: 'pending',
      defaultCommissionType: 'fixed_fee',
      defaultCommissionValue: '99.00',
      isActive: true,
    };
    await db.insert(partners).values(partnerRow);
    await setSession(created);
    redirect('/onboarding/partner');
  }

  // ---- Restaurant owner sign-up ----
  const newUser: NewUser = {
    email,
    name,
    passwordHash,
    role: 'restaurant_owner',
    emailVerified: true,
    emailVerifiedAt: new Date(),
    lastSignInAt: new Date(),
  };
  const [created] = await db.insert(users).values(newUser).returning();
  if (!created) {
    return { error: 'Could not create your account. Please try again.', email, name, accountType };
  }

  await setSession(created);
  const next = safeNext(data.next);
  redirect(next && next !== '/' ? next : '/onboarding');
});

export async function signOut() {
  const user = await getUser();
  if (user) {
    const withRestaurant = await getUserWithRestaurant(user.id);
    await logActivity(withRestaurant?.restaurant?.id, user.id, 'SIGN_OUT');
  }
  await clearSession();
  const store = await cookies();
  store.delete(ACTIVE_RESTAURANT_COOKIE);
}

const updatePasswordSchema = z.object({
  currentPassword: z.string().min(8, 'Password must be at least 8 characters').max(100),
  newPassword: z.string().min(8, 'New password must be at least 8 characters').max(100),
  confirmPassword: z.string().min(8).max(100),
});

export const updatePassword = validatedActionWithUser(
  updatePasswordSchema,
  async (data, _formData, user) => {
    const { currentPassword, newPassword, confirmPassword } = data;

    if (!user.passwordHash) {
      return { error: 'Your account does not have a password set.' };
    }

    const valid = await comparePasswords(currentPassword, user.passwordHash);
    if (!valid) {
      return { error: 'Current password is incorrect.' };
    }
    if (currentPassword === newPassword) {
      return { error: 'New password must be different from the current password.' };
    }
    if (confirmPassword !== newPassword) {
      return { error: 'New password and confirmation do not match.' };
    }

    const passwordHash = await hashPassword(newPassword);
    await db
      .update(users)
      .set({ passwordHash, updatedAt: new Date() })
      .where(eq(users.id, user.id));

    const withRestaurant = await getUserWithRestaurant(user.id);
    await logActivity(withRestaurant?.restaurant?.id, user.id, 'UPDATE_PASSWORD');

    return { success: 'Password updated successfully.' };
  }
);

const deleteAccountSchema = z.object({
  password: z.string().min(8, 'Enter your password to confirm').max(100),
});

export const deleteAccount = validatedActionWithUser(
  deleteAccountSchema,
  async (data, _formData, user) => {
    if (!user.passwordHash) {
      return { error: 'Account deletion is not available for this account.' };
    }
    const valid = await comparePasswords(data.password, user.passwordHash);
    if (!valid) {
      return { error: 'Incorrect password. Account deletion failed.' };
    }

    const owned = await db
      .select({ id: restaurants.id })
      .from(restaurants)
      .where(and(eq(restaurants.ownerId, user.id), isNull(restaurants.deletedAt)))
      .limit(1);

    if (owned.length > 0) {
      return {
        error:
          'You still own a restaurant. Transfer or close your restaurant before deleting your account.',
      };
    }

    await db.insert(activityLogs).values({
      userId: user.id,
      action: 'DELETE_ACCOUNT',
    });

    await db
      .update(users)
      .set({
        deletedAt: new Date(),
        email: `${user.email}.deleted.${user.id}`,
        updatedAt: new Date(),
      })
      .where(eq(users.id, user.id));

    await clearSession();
    redirect('/sign-in');
  }
);

const updateAccountSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  email: z.string().email('Invalid email address').max(255),
});

export const updateAccount = validatedActionWithUser(
  updateAccountSchema,
  async (data, _formData, user) => {
    const name = data.name.trim();
    const email = data.email.trim().toLowerCase();

    if (email !== user.email) {
      const taken = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.email, email))
        .limit(1);
      if (taken.length > 0 && taken[0].id !== user.id) {
        return { error: 'That email address is already in use.', name, email };
      }
    }

    await db
      .update(users)
      .set({ name, email, updatedAt: new Date() })
      .where(eq(users.id, user.id));

    const withRestaurant = await getUserWithRestaurant(user.id);
    await logActivity(withRestaurant?.restaurant?.id, user.id, 'UPDATE_ACCOUNT');

    return { name, email, success: 'Account updated successfully.' };
  }
);

